package middleware

import (
	"github.com/gofiber/fiber/v2"
)

// RealUserMiddleware ensures the request is from a real (non-anonymous) Firebase user.
// Must be used after UserMiddleware so that "is_anonymous" is set in Locals.
// Use this for actions that must not be performed by anonymous users (e.g. creating boards,
// saving custom themes, coin purchases) to avoid losing context or crediting the wrong account.
func RealUserMiddleware(c *fiber.Ctx) error {
	isAnon, _ := c.Locals("is_anonymous").(bool)
	if isAnon {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"error": "This action requires a logged-in account. Please sign in with Google or email.",
		})
	}
	return c.Next()
}
