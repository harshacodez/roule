package middleware

import (
	"context"
	"os"
	"strings"

	"roule/config"
	"roule/models"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/websocket/v2"
)

// SocketAuthMiddleware authenticates WebSocket upgrade requests only.
// Token sources (in precedence):
//   - query param "token" (e.g. /game/:id?token=ID_TOKEN)
//   - Sec-WebSocket-Protocol (browser: new WebSocket(url, idToken))
//   - cookie "token"
//   - Authorization header "Bearer <token>" (useful for non-browser clients)
func SocketAuthMiddleware(c *fiber.Ctx) error {
	// If this is not an upgrade request, skip and let HTTP middleware handle it.
	if !websocket.IsWebSocketUpgrade(c) {
		return c.Next()
	}

	tokenString := extractTokenFromHandshake(c)
	if tokenString == "" {
		// For an upgrade request, respond with a simple status string.
		// Fiber will use this status for the handshake response.
		return c.Status(fiber.StatusUnauthorized).SendString("Unauthorized")
	}

	loadTestSecret := os.Getenv("LOAD_TEST_SECRET")
	providedSecret := c.Get("X-Load-Test")
	if providedSecret == "" {
		providedSecret = extractLoadTestHeaderFromHandshake(c)
	}

	// Strictly require LOAD_TEST_SECRET on the server to be set and matched
	if loadTestSecret != "" && providedSecret == loadTestSecret {
		if strings.HasPrefix(tokenString, "mock_") {
			uid := strings.TrimPrefix(tokenString, "mock_")
			c.Locals("user", models.User{
				UID:   uid,
				Email: uid + "@mock.com",
				Name:  "Mock User " + uid,
			})
			c.Locals("allowed", true)

			if proto := c.Get("Sec-WebSocket-Protocol"); proto != "" {
				c.Set("Sec-WebSocket-Protocol", proto)
			}

			return c.Next()
		}
	}

	authClient, err := config.GetFirebaseApp().Auth(context.Background())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).
			SendString("Internal Server Error")
	}

	verified, err := authClient.VerifyIDToken(context.Background(), tokenString)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).SendString("Invalid token")
	}

	claims := verified.Claims
	email, _ := claims["email"].(string)
	name, _ := claims["name"].(string)

	user := models.User{
		UID:   verified.UID,
		Email: email,
		Name:  name,
	}

	// Make user available to the websocket handler
	c.Locals("user", user)
	c.Locals("allowed", true)

	// If a Sec-WebSocket-Protocol was used to pass the token, echo it back
	// so some clients/subprotocol flows expecting it behave correctly.
	if proto := c.Get("Sec-WebSocket-Protocol"); proto != "" {
		c.Set("Sec-WebSocket-Protocol", proto)
	}

	return c.Next()
}

func extractTokenFromHandshake(c *fiber.Ctx) string {
	// 1) query param "token"
	if t := c.Query("token"); t != "" {
		return strings.TrimPrefix(strings.TrimSpace(t), "Bearer ")
	}

	// 2) Sec-WebSocket-Protocol (may be comma-separated)
	if proto := c.Get("Sec-WebSocket-Protocol"); proto != "" {
		parts := strings.Split(proto, ",")
		for _, p := range parts {
			p = strings.TrimSpace(p)
			if p != "" {
				return strings.TrimPrefix(p, "Bearer ")
			}
		}
	}

	// 3) cookie "token"
	if cookie := c.Cookies("token"); cookie != "" {
		return strings.TrimPrefix(cookie, "Bearer ")
	}

	// 4) Authorization header (for non-browser clients)
	if auth := c.Get("Authorization"); auth != "" {
		return strings.TrimPrefix(strings.TrimSpace(auth), "Bearer ")
	}

	return ""
}

func extractLoadTestHeaderFromHandshake(c *fiber.Ctx) string {
	if t := c.Query("X-Load-Test"); t != "" {
		return strings.TrimSpace(t)
	}
	if cookie := c.Cookies("x-load-test"); cookie != "" {
		return strings.TrimSpace(cookie)
	}
	if auth := c.Get("X-Load-Test"); auth != "" {
		return strings.TrimSpace(auth)
	}
	return ""
}
