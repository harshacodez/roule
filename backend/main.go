package main

import (
	"bytes"
	"context"
	"log"
	"net"
	"os"
	"os/signal"
	"roule/config"
	"roule/controllers"
	"roule/controllers/gameControllers"
	"roule/helpers"
	"roule/hub"
	"roule/metrics"
	"roule/middleware"
	pb "roule/proto"
	"roule/routes"
	"strconv"
	"syscall"
	"time"

	"github.com/getsentry/sentry-go"
	sentryfiber "github.com/getsentry/sentry-go/fiber"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/limiter"
	"github.com/gofiber/fiber/v2/middleware/logger"
	fiberRecover "github.com/gofiber/fiber/v2/middleware/recover"
	redisstorage "github.com/gofiber/storage/redis/v3"
	"github.com/joho/godotenv"
	"github.com/redis/go-redis/v9"
)

func envFloat(key string, defaultVal float64) float64 {
	s := os.Getenv(key)
	if s == "" {
		return defaultVal
	}
	v, err := strconv.ParseFloat(s, 64)
	if err != nil {
		return defaultVal
	}
	if v < 0 {
		return 0
	}
	if v > 1 {
		return 1
	}
	return v
}

func envBool(key string, defaultVal bool) bool {
	s := os.Getenv(key)
	if s == "" {
		return defaultVal
	}
	b, err := strconv.ParseBool(s)
	if err != nil {
		return defaultVal
	}
	return b
}

// redisStorageConfig builds gofiber/storage/redis Config from env (REDIS_ADDR, REDIS_PASSWORD, REDIS_DB).
func redisStorageConfig() redisstorage.Config {
	addr := os.Getenv("REDIS_ADDR")
	if addr == "" {
		addr = "localhost:6379"
	}
	host, portStr, _ := net.SplitHostPort(addr)
	if host == "" {
		host = addr
		portStr = "6379"
	}
	port, _ := strconv.Atoi(portStr)
	if port <= 0 {
		port = 6379
	}
	db := 0
	if s := os.Getenv("REDIS_DB"); s != "" {
		if n, err := strconv.Atoi(s); err == nil && n >= 0 {
			db = n
		}
	}
	return redisstorage.Config{
		Host:     host,
		Port:     port,
		Password: os.Getenv("REDIS_PASSWORD"),
		Database: db,
		Reset:    false,
	}
}

func main() {
	// Global crash protection: recover from any panic on the main goroutine
	defer func() {
		if r := recover(); r != nil {
			log.Printf("[CRASH PROTECTION] main goroutine panic: %v", r)
			// Exit with non-zero so process managers can restart
			os.Exit(1)
		}
	}()

	// Load environment variables from .env file
	if err := godotenv.Load(); err != nil {
		log.Println("Warning: Error loading .env file:", err)
	}

	// Initialize Sentry early (before any handlers run). Set SENTRY_DSN in .env to enable.
	// Low-cost, high-perf: low trace sample rate, no blocking delivery, optional logs.
	dsn := os.Getenv("SENTRY_DSN")
	if dsn != "" {
		tracesRate := envFloat("SENTRY_TRACES_SAMPLE_RATE", 0.1) // 10% default; 1.0 = 100%
		enableLogs := envBool("SENTRY_LOGS_ENABLED", false)      // off by default (expensive)
		env := os.Getenv("SENTRY_ENVIRONMENT")                   // e.g. production, staging
		if env == "" {
			env = "production"
		}
		if err := sentry.Init(sentry.ClientOptions{
			Dsn:              dsn,
			Environment:      env,
			EnableTracing:    true,
			TracesSampleRate: tracesRate,
			EnableLogs:       enableLogs,
			// Keep 100% of errors (they're few and critical); optional: set SampleRate < 1 to reduce volume.
			SampleRate: 1.0,
			BeforeSend: func(event *sentry.Event, hint *sentry.EventHint) *sentry.Event {
				if hint.Context != nil {
					// Add request-scoped data here if needed
				}
				return event
			},
		}); err != nil {
			log.Printf("Sentry initialization failed: %v", err)
		} else {
			defer sentry.Flush(2 * time.Second)
		}
	}

	config.InitRedis()
	config.InitFirebase()

	hub.InitHub(hub.Options{
		UseRedis: false,
		Logger:   log.Default(),
	})

	app := fiber.New(fiber.Config{
		// Trust proxy so c.IP() (and rate limiter) use real client IP from X-Forwarded-For.
		// Required when behind Caddy, Nginx, or Cloudflare (use CF-Connecting-IP for Cloudflare).
		ProxyHeader: "X-Forwarded-For",
	})

	timerService := helpers.InitTimerService(config.GetRedisClient())
	defer timerService.Shutdown()
	timerService.OnExpire(controllers.CentralTimeHandler)

	// Prometheus metrics: scrape via GET /metrics.
	metrics.Init()

	// Sentry first: captures panics and reports them, then repanics so Fiber Recover can respond.
	// WaitForDelivery: false = non-blocking (better latency, events sent in background).
	sentryHandler := sentryfiber.New(sentryfiber.Options{
		Repanic:         true,
		WaitForDelivery: false,
		Timeout:         2 * time.Second,
	})
	app.Use(sentryHandler)

	// Recover middleware after Sentry so every request panic is reported then handled.
	app.Use(fiberRecover.New())

	// Reliable rate limiting: Redis-backed so limits are shared across all instances (no per-process drift).
	rateLimitStore := redisstorage.New(redisStorageConfig())
	defer rateLimitStore.Close()

	rateMax := 60
	if s := os.Getenv("RATE_LIMIT_MAX"); s != "" {
		if n, err := strconv.Atoi(s); err == nil && n > 0 {
			rateMax = n
		}
	}
	rateExp := 1 * time.Minute
	if s := os.Getenv("RATE_LIMIT_EXP"); s != "" {
		if d, err := time.ParseDuration(s); err == nil && d > 0 {
			rateExp = d
		}
	}
	app.Use(limiter.New(limiter.Config{
		Max:        rateMax,
		Expiration: rateExp,
		Storage:    rateLimitStore,
		KeyGenerator: func(c *fiber.Ctx) string {
			// Per-IP key; optional: use user ID when authenticated for per-user limits
			return c.IP()
		},
		Next: func(c *fiber.Ctx) bool {
			p := c.Path()
			return p == "/health" || p == "/health/ready" || p == "/metrics"
		},
	}))

	app.Use(cors.New(cors.Config{
		AllowOrigins:     os.Getenv("ALLOWED_ORIGINS"),
		AllowMethods:     "GET,POST,HEAD,PUT,DELETE,PATCH,OPTIONS",
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization, X-Debug-Token",
		AllowCredentials: true,
	}))

	app.Use(logger.New())

	app.Get("/", func(c *fiber.Ctx) error {
		return c.SendString("Roule API")
	})

	gameRoutes := app.Group("/game")
	routes.GameRoutes(gameRoutes)

	userRoutes := app.Group("/user")
	routes.UserRoutes(userRoutes)

	boardRoutes := app.Group("/board")
	routes.BoardRoutes(boardRoutes)

	app.Get("/check/:gameId", middleware.UserMiddleware, gameControllers.CheckStarted)

	// Debug/testing-only routes for manipulating game state across all games.
	// Guarded by DebugGuardMiddleware (env + shared secret) + UserMiddleware.
	debugRoutes := app.Group("/debug")
	routes.DebugRoutes(debugRoutes)

	app.Get("/health", func(c *fiber.Ctx) error {
		return c.SendString("OK")
	})

	// Turnstile: verify client token before allowing app load (frontend gates on this)
	app.Post("/verify-turnstile", controllers.VerifyTurnstile)

	// Readiness: pings Redis (and optionally Firebase). Use for load balancer / k8s readiness.
	app.Get("/health/ready", func(c *fiber.Ctx) error {
		ctx, cancel := context.WithTimeout(c.Context(), 3*time.Second)
		defer cancel()
		if err := config.GetRedisClient().Ping(ctx).Err(); err != nil {
			log.Printf("[Health] Redis ping failed: %v", err)
			return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "Redis unavailable"})
		}
		return c.JSON(fiber.Map{"status": "ready"})
	})

	app.Get("/metrics", func(c *fiber.Ctx) error {
		var buf bytes.Buffer
		if err := metrics.WritePrometheusMetrics(&buf); err != nil {
			return c.Status(fiber.StatusInternalServerError).SendString("metrics scrape failed")
		}
		c.Set("Content-Type", "text/plain; version=0.0.4")
		return c.Send(buf.Bytes())
	})

	app.Get("/gameInfo/:id", func(c *fiber.Ctx) error {
		ctx := context.Background()
		gameId := c.Params("id")
		redisClient := config.GetRedisClient()

		raw, err := redisClient.Get(ctx, gameId).Result()
		if err == redis.Nil {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Game not found",
			})
		} else if err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to load game",
			})
		}

		var gameInfo pb.GameInfo
		if err := helpers.UnmarshalProto([]byte(raw), &gameInfo); err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to unmarshal game data",
			})
		}

		jsonBytes, err := helpers.MarshalProtoJSON(&gameInfo)
		if err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to marshal game data to JSON",
			})
		}

		c.Set(fiber.HeaderContentType, fiber.MIMEApplicationJSON)
		return c.Send(jsonBytes)
	})

	gifRoutes := app.Group("/gif")
	routes.GifRoutes(gifRoutes)

	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}
	addr := "0.0.0.0:" + port

	// Graceful shutdown: on SIGINT/SIGTERM, stop accepting new connections and drain.
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-quit
		log.Println("Shutting down server...")
		_ = app.Shutdown()
	}()

	if err := app.Listen(addr); err != nil {
		log.Fatalf("Listen failed: %v", err)
	}
	log.Println("Server stopped")
}
