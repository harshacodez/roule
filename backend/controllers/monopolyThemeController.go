package controllers

import (
	"errors"
	"log"
	"net/http"
	"roule/config"
	"roule/data"
	"roule/models"
	"strings"
	"time"

	"cloud.google.com/go/firestore"
	v "github.com/go-ozzo/ozzo-validation"
	"github.com/gofiber/fiber/v2"
	"google.golang.org/api/iterator"
)

// Firestore models for custom Monopoly themes. These mirror data.MonopolyTheme.
type MonopolyThemeCardRequest struct {
	Name    string `json:"name" firestore:"name"`
	Icon    string `json:"icon" firestore:"icon"`
	Price   int    `json:"price" firestore:"price"`
	Subtype string `json:"subtype" firestore:"subtype"`
}

type MonopolyThemeDirectionRequest struct {
	Direction string                     `json:"direction" firestore:"direction"`
	Cards     []MonopolyThemeCardRequest `json:"cards" firestore:"cards"`
}

type SaveMonopolyThemeRequest struct {
	ThemeID    string                          `json:"themeId" firestore:"themeId"`
	Name       string                          `json:"name" firestore:"name"`
	Directions []MonopolyThemeDirectionRequest `json:"directions" firestore:"directions"`
	IsPublic   bool                            `json:"isPublic" firestore:"isPublic"`
}

// validateMonopolyThemeRequest ensures the theme can be used in gameplay.
func validateMonopolyThemeRequest(req *SaveMonopolyThemeRequest) error {
	requiredDirections := []string{"top", "right", "bottom", "left", "corner"}

	return v.ValidateStruct(
		req,
		v.Field(&req.ThemeID, v.Required, v.RuneLength(1, 128)),
		v.Field(&req.Name, v.Required, v.RuneLength(1, 50)),
		v.Field(&req.Directions, v.Required, v.Length(5, 5)),
		v.Field(&req.Directions, v.By(func(value interface{}) error {
			dirs, ok := value.([]MonopolyThemeDirectionRequest)
			if !ok {
				return errors.New("invalid directions payload")
			}

			seen := map[string]bool{}
			for _, d := range dirs {
				if d.Direction == "" {
					return errors.New("direction cannot be empty")
				}
				if seen[d.Direction] {
					return errors.New("duplicate direction: " + d.Direction)
				}
				seen[d.Direction] = true
				// Relaxed: Removed check for len(d.Cards) == 0
			}

			for _, rd := range requiredDirections {
				if !seen[rd] {
					return errors.New("missing required direction: " + rd)
				}
			}

			// Basic corner validation to avoid broken boards.
			for _, d := range dirs {
				if d.Direction != "corner" {
					continue
				}

				// Relaxed: If no cards are provided for corner (e.g. empty save), allow it for now.
				// The frontend should ideally send them, but if it doesn't, we shouldn't block saving the board layout.
				if len(d.Cards) == 0 {
					continue
				}

				// We require at least GO and Jail; Vacation and Go to jail are highly recommended.
				hasGo := false
				hasJail := false
				for _, c := range d.Cards {
					if c.Name == "GO" {
						hasGo = true
					}
					if c.Name == "Jail" {
						hasJail = true
					}
				}
				if !hasGo || !hasJail {
					return errors.New("corner direction must include GO and Jail cards")
				}
			}

			return nil
		})),
	)
}

// SaveMonopolyTheme upserts a custom Monopoly theme for the authenticated user.
// If a document with themeId already exists and belongs to the user, it is updated.
func SaveMonopolyTheme(c *fiber.Ctx) error {
	user, ok := c.Locals("user").(models.User)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "unauthorized"})
	}

	req := &SaveMonopolyThemeRequest{}
	if err := c.BodyParser(req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid request body"})
	}

	if err := validateMonopolyThemeRequest(req); err != nil {
		log.Printf("[MonopolyTheme] validation: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid theme payload"})
	}

	fs := config.GetFirestoreClient()
	if fs == nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "firestore not initialized"})
	}

	ctx := c.Context()

	docRef := fs.Collection("monopolyThemes").Doc(req.ThemeID)
	doc, err := docRef.Get(ctx)
	if err != nil && statusCodeFromFirestoreError(err) != http.StatusNotFound {
		log.Printf("[MonopolyTheme] get doc error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to load theme"})
	}

	// If doc exists and belongs to a different owner, forbid update.
	if doc.Exists() {
		if owner, ok := doc.Data()["ownerId"].(string); ok && owner != user.UID {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "you do not own this theme"})
		}
	}

	now := time.Now()

	themeData := map[string]interface{}{
		"themeId":    req.ThemeID,
		"name":       req.Name,
		"ownerId":    user.UID,
		"directions": req.Directions,
		"isPublic":   req.IsPublic,
		"updatedAt":  now,
	}

	if !doc.Exists() {
		themeData["createdAt"] = now
	}

	if _, err := docRef.Set(ctx, themeData, firestore.MergeAll); err != nil {
		log.Printf("[MonopolyTheme] save error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to save theme"})
	}

	// Clear any cached version in the data package so new changes are picked up.
	data.InvalidateCustomMonopolyThemeCache(req.ThemeID)

	return c.Status(http.StatusOK).JSON(fiber.Map{
		"message": "theme saved",
		"themeId": req.ThemeID,
	})
}

// ListMonopolyThemes returns all custom themes owned by the authenticated user.
// This is used by the frontend customization UI to populate the theme selector.
// When Firestore is not initialized (e.g. local dev without credentials), returns 200 with empty themes.
func ListMonopolyThemes(c *fiber.Ctx) error {
	user, ok := c.Locals("user").(models.User)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "unauthorized"})
	}

	fs := config.GetFirestoreClient()
	if fs == nil {
		return c.Status(http.StatusOK).JSON(fiber.Map{"themes": []interface{}{}})
	}

	ctx := c.Context()
	uid := user.UID

	type ThemeSummary struct {
		ThemeID string `json:"themeId"`
		Name    string `json:"name"`
	}
	seen := make(map[string]bool)
	themes := []ThemeSummary{}

	appendDocs := func(iter *firestore.DocumentIterator) error {
		for {
			doc, err := iter.Next()
			if err != nil {
				if err == iterator.Done || errors.Is(err, iterator.Done) || strings.Contains(err.Error(), "no more items in iterator") {
					return nil
				}
				return err
			}
			id := doc.Ref.ID
			if seen[id] {
				continue
			}
			seen[id] = true
			var themeDoc struct {
				ThemeID string `firestore:"themeId"`
				Name    string `firestore:"name"`
			}
			if err := doc.DataTo(&themeDoc); err != nil {
				log.Printf("[MonopolyTheme] DataTo error: %v", err)
				continue
			}
			if themeDoc.ThemeID == "" {
				themeDoc.ThemeID = id
			}
			themes = append(themes, ThemeSummary{ThemeID: themeDoc.ThemeID, Name: themeDoc.Name})
		}
	}

	// Query by ownerId (used by SaveMonopolyTheme and by SaveBoard sync).
	iterOwner := fs.Collection("monopolyThemes").Where("ownerId", "==", uid).Documents(ctx)
	defer iterOwner.Stop()
	if err := appendDocs(iterOwner); err != nil {
		log.Printf("[MonopolyTheme] list error (ownerId): %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to list themes"})
	}

	// Also query by userId for backwards compatibility if any themes were stored with userId.
	iterUser := fs.Collection("monopolyThemes").Where("userId", "==", uid).Documents(ctx)
	defer iterUser.Stop()
	if err := appendDocs(iterUser); err != nil {
		log.Printf("[MonopolyTheme] list error (userId): %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to list themes"})
	}

	return c.Status(http.StatusOK).JSON(fiber.Map{
		"themes": themes,
	})
}

// CustomBoardPaymentCheck returns whether the authenticated user has paid for (purchased) the custom board.
// It reads from the same Firestore "purchases" collection used by roule-payments (productId = custom board id, productType = "monopoly").
func CustomBoardPaymentCheck(c *fiber.Ctx) error {
	user, ok := c.Locals("user").(models.User)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "unauthorized"})
	}
	customBoardID := c.Params("custom_board_id")
	if customBoardID == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "missing custom_board_id"})
	}

	fs := config.GetFirestoreClient()
	if fs == nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "firestore not initialized"})
	}

	ctx := c.Context()
	doc, err := fs.Collection("purchases").Doc(user.UID).Get(ctx)
	if err != nil {
		log.Printf("[MonopolyTheme] purchases get error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to check purchases"})
	}

	var purchasesData struct {
		Purchases []struct {
			ProductID   string `firestore:"productId"`
			ProductType string `firestore:"productType"`
		} `firestore:"purchases"`
	}
	if err := doc.DataTo(&purchasesData); err != nil {
		return c.Status(http.StatusOK).JSON(fiber.Map{"isPaid": false})
	}

	for _, p := range purchasesData.Purchases {
		if p.ProductType == "monopoly" && p.ProductID == customBoardID {
			return c.Status(http.StatusOK).JSON(fiber.Map{"isPaid": true})
		}
	}
	return c.Status(http.StatusOK).JSON(fiber.Map{"isPaid": false})
}

// GetMonopolyThemeByID returns the full theme data (name, directions, cards) for a theme id.
// Used by the frontend to load custom theme data for gameplay. Built-in themes are returned from data; custom themes from Firestore.
func GetMonopolyThemeByID(c *fiber.Ctx) error {
	themeID := c.Params("themeId")
	if themeID == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "missing themeId"})
	}

	theme, err := data.GetMonopolyThemeByID(themeID)
	if err != nil {
		log.Printf("[MonopolyTheme] get theme %s: %v", themeID, err)
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "theme not found"})
	}

	// Convert to JSON-friendly shape (directions with cards)
	type cardOut struct {
		Name    string `json:"name"`
		Icon    string `json:"icon"`
		Price   int    `json:"price"`
		Subtype string `json:"subtype"`
	}
	type directionOut struct {
		Direction string    `json:"direction"`
		Cards     []cardOut `json:"cards"`
	}
	out := struct {
		Name       string         `json:"name"`
		Directions []directionOut `json:"directions"`
	}{
		Name:       theme.Name,
		Directions: make([]directionOut, 0, len(theme.DirectionCards)),
	}
	for _, d := range theme.DirectionCards {
		cards := make([]cardOut, 0, len(d.Cards))
		for _, card := range d.Cards {
			cards = append(cards, cardOut{Name: card.Name, Icon: card.Icon, Price: card.Price, Subtype: card.Subtype})
		}
		out.Directions = append(out.Directions, directionOut{Direction: d.Direction, Cards: cards})
	}
	return c.Status(http.StatusOK).JSON(out)
}

// statusCodeFromFirestoreError maps common Firestore errors to HTTP codes.
// For now we treat "NotFound" specially and everything else as 500.
func statusCodeFromFirestoreError(err error) int {
	if err == nil {
		return http.StatusOK
	}
	// Firestore client wraps errors; string check is sufficient for our use here.
	if err.Error() == "rpc error: code = NotFound desc = requested entity was not found" {
		return http.StatusNotFound
	}
	return http.StatusInternalServerError
}
