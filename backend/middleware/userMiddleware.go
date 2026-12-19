package middleware

import (
	"context"
	"os"
	"roule/config"
	"roule/models"
	"strings"

	"github.com/gofiber/fiber/v2"
)

func UserMiddleware(c *fiber.Ctx) error {
	authToken := c.Get("Authorization")

	if authToken == "" {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}

	tokenString := strings.TrimPrefix(authToken, "Bearer ")

	if loadTestSecret := os.Getenv("LOAD_TEST_SECRET"); loadTestSecret != "" && c.Get("X-Load-Test") == loadTestSecret && strings.HasPrefix(tokenString, "mock_") {
		uid := strings.TrimPrefix(tokenString, "mock_")
		c.Locals("user", models.User{
			UID:   uid,
			Email: uid + "@mock.com",
			Name:  "Mock User " + uid,
		})
		c.Locals("is_anonymous", false)
		return c.Next()
	}

	authClient, err := config.GetFirebaseApp().Auth(context.Background())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create Firebase auth client"})
	}

	token, err := authClient.VerifyIDToken(context.Background(), tokenString)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid token"})
	}

	claims := token.Claims

	email, _ := claims["email"].(string)
	name, _ := claims["name"].(string)

	user := models.User{
		UID:   token.UID,
		Email: email,
		Name:  name,
	}

	c.Locals("user", user)

	// Firebase stores sign-in provider under firebase.sign_in_provider; "anonymous" means anonymous user.
	isAnonymous := false
	if firebase, ok := claims["firebase"].(map[string]interface{}); ok {
		if provider, _ := firebase["sign_in_provider"].(string); provider == "anonymous" {
			isAnonymous = true
		}
	}
	c.Locals("is_anonymous", isAnonymous)

	return c.Next()
}
