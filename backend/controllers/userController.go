package controllers

import (
	"context"
	"log"

	"roule/config"
	"roule/models"

	"cloud.google.com/go/firestore"
	"github.com/gofiber/fiber/v2"
	"google.golang.org/api/iterator"
)

type User struct {
	Uid  string `json:"uid"`
	Name string `json:"name"`
}

// GetUserResults returns the last 10 game results for the current user.
// Requires Firestore composite index on collection "results": participantIds (Array-contains), endedAt (Descending).
// If missing, Firestore returns an error with a URL to create the index.
func GetUserResults(c *fiber.Ctx) error {
	u, ok := c.Locals("user").(models.User)
	if !ok {
		log.Printf("[GetUserResults] missing or invalid user in context")
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}
	fs := config.GetFirestoreClient()
	if fs == nil {
		log.Printf("[GetUserResults] Firestore client not initialized")
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Firestore not configured"})
	}
	ctx := context.Background()
	query := fs.Collection("results").
		Where("participantIds", "array-contains", u.UID).
		OrderBy("endedAt", firestore.Desc).
		Limit(10)

	log.Printf("[GetUserResults] querying results for user=%s", u.UID)

	iter := query.Documents(ctx)
	defer iter.Stop()
	var results []map[string]interface{}
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			log.Printf("[GetUserResults] iterator error for user=%s: %v", u.UID, err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error":   "Failed to read results",
				"details": "firestore_iterator_error",
			})
		}
		data := doc.Data()
		data["gameId"] = doc.Ref.ID
		results = append(results, data)
	}
	log.Printf("[GetUserResults] fetched %d results for user=%s", len(results), u.UID)
	return c.JSON(fiber.Map{"results": results})
}

func CreateUser(c *fiber.Ctx) error {
	user := &User{}

	if err := c.BodyParser(user); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	userRef := config.GetFirestoreClient().Collection("users").Doc(user.Uid)

	_, err := userRef.Set(c.Context(), user)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create user"})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "User created successfully"})
}
