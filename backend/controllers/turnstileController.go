package controllers

import (
	"encoding/json"
	"log"
	"net/http"
	"net/url"
	"os"

	"github.com/go-resty/resty/v2"
	"github.com/gofiber/fiber/v2"
)

const turnstileVerifyURL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

type turnstileVerifyRequest struct {
	Token string `json:"token"`
}

type turnstileVerifyResponse struct {
	Success    bool     `json:"success"`
	ErrorCodes []string `json:"error-codes,omitempty"`
}

// VerifyTurnstile verifies the Turnstile token with Cloudflare and returns 200 on success.
// Expects JSON body: { "token": "<client-turnstile-token>" }
// Requires TURNSTILE_SECRET_KEY in .env.
func VerifyTurnstile(c *fiber.Ctx) error {
	secret := os.Getenv("TURNSTILE_SECRET_KEY")
	if secret == "" {
		log.Println("[Turnstile] TURNSTILE_SECRET_KEY not set")
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Turnstile not configured",
		})
	}

	var body turnstileVerifyRequest
	if err := c.BodyParser(&body); err != nil || body.Token == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Missing or invalid token",
		})
	}

	form := url.Values{}
	form.Set("secret", secret)
	form.Set("response", body.Token)
	if ip := c.IP(); ip != "" {
		form.Set("remoteip", ip)
	}

	client := resty.New()
	resp, err := client.R().
		SetHeader("Content-Type", "application/x-www-form-urlencoded").
		SetBody(form.Encode()).
		Post(turnstileVerifyURL)

	if err != nil {
		log.Printf("[Turnstile] siteverify request error: %v", err)
		return c.Status(fiber.StatusBadGateway).JSON(fiber.Map{
			"error": "Verification failed",
		})
	}

	if resp.StatusCode() != http.StatusOK {
		log.Printf("[Turnstile] siteverify HTTP %d: %s", resp.StatusCode(), string(resp.Body()))
		return c.Status(fiber.StatusBadGateway).JSON(fiber.Map{
			"error": "Verification failed",
		})
	}

	var result turnstileVerifyResponse
	if err := json.Unmarshal(resp.Body(), &result); err != nil {
		log.Printf("[Turnstile] siteverify parse error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Verification failed",
		})
	}

	if !result.Success {
		log.Printf("[Turnstile] siteverify failed: %v", result.ErrorCodes)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error":   "Verification failed",
			"details": result.ErrorCodes,
		})
	}

	return c.JSON(fiber.Map{"success": true})
}
