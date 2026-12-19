package middleware

import (
	"os"

	"github.com/gofiber/fiber/v2"
)

// DebugGuardMiddleware protects testing/debug-only HTTP endpoints.
// Guardrails:
// - Disabled when APP_ENV or SENTRY_ENVIRONMENT is "production".
// - Requires ENABLE_DEBUG_TOOLS=true.
// - Requires a shared secret in the X-Debug-Token header matching DEBUG_ADMIN_TOKEN.
func DebugGuardMiddleware(c *fiber.Ctx) error {
	appEnv := os.Getenv("APP_ENV")
	sentryEnv := os.Getenv("SENTRY_ENVIRONMENT")

	if appEnv == "production" || sentryEnv == "production" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"error": "debug tools are disabled in production",
		})
	}

	if os.Getenv("ENABLE_DEBUG_TOOLS") != "true" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"error": "debug tools are not enabled on this environment",
		})
	}

	expectedToken := os.Getenv("DEBUG_ADMIN_TOKEN")
	if expectedToken == "" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"error": "debug admin token not configured",
		})
	}

	if c.Get("X-Debug-Token") != expectedToken {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
			"error": "invalid debug token",
		})
	}

	return c.Next()
}
