package controllers

import (
	"log"
	"roule/config"
	"roule/data"
	"roule/models"
	"time"

	"cloud.google.com/go/firestore"
	v "github.com/go-ozzo/ozzo-validation"
	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

func CreateBoard(c *fiber.Ctx) error {
	boardId := uuid.New().String()

	fireStore := config.GetFirestoreClient()

	_, err := fireStore.Collection("boards").Doc(boardId).Set(c.Context(), fiber.Map{
		"boardId":   boardId,
		"userId":    c.Locals("user").(models.User).UID,
		"createdAt": time.Now(),
	})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create board"})
	}

	return c.Status(200).JSON(fiber.Map{
		"boardId": boardId,
	})

}

func GetBoard(c *fiber.Ctx) error {
	boardId := c.Params("boardId")
	userId := c.Locals("user").(models.User).UID

	log.Printf("[Board] GetBoard request for boardId: %s, userId: %s", boardId, userId)

	fireStore := config.GetFirestoreClient()

	doc, err := fireStore.Collection("boards").Doc(boardId).Get(c.Context())

	if err != nil {
		if status.Code(err) == codes.NotFound {
			log.Printf("[Board] GetBoard board not found: %s", boardId)
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Board not found"})
		}
		log.Printf("[Board] GetBoard error getting doc: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to get board"})
	}

	data := doc.Data()
	if data["userId"] != userId {
		log.Printf("[Board] GetBoard unauthorized access. Owner: %v, Requestor: %s", data["userId"], userId)
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "You are not authorized to get this board"})
	}

	log.Printf("[Board] GetBoard success for boardId: %s", boardId)
	return c.Status(200).JSON(fiber.Map{
		"board": data,
	})
}

type UpdateNameRequest struct {
	Name string `json:"name"`
}

func UpdateName(c *fiber.Ctx) error {

	boardId := c.Params("boardId")

	updateNameRequest := &UpdateNameRequest{}

	if err := c.BodyParser(updateNameRequest); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if err := v.ValidateStruct(updateNameRequest,
		v.Field(&updateNameRequest.Name, v.Required, v.Length(1, 20)),
	); err != nil {
		log.Printf("[Board] UpdateName validation: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request"})
	}

	fireStore := config.GetFirestoreClient()
	docRef := fireStore.Collection("boards").Doc(boardId)

	doc, err := docRef.Get(c.Context())
	if err != nil {
		if status.Code(err) == codes.NotFound {
			// Document doesn't exist, create it
			_, err = docRef.Set(c.Context(), map[string]interface{}{
				"boardId":   boardId,
				"userId":    c.Locals("user").(models.User).UID,
				"name":      updateNameRequest.Name,
				"createdAt": time.Now(),
			})
			if err != nil {
				log.Printf("[Board] Failed to create board %s: %v", boardId, err)
				return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create board"})
			}
			return c.Status(200).JSON(fiber.Map{
				"message": "Successfully updated name",
			})
		}
		log.Printf("[Board] Failed to get board %s: %v", boardId, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to update name"})
	}

	// Check ownership
	if currentUserId, ok := doc.Data()["userId"].(string); ok {
		if currentUserId != c.Locals("user").(models.User).UID {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "You are not authorized to update this board"})
		}
	}

	_, err = docRef.Update(c.Context(), []firestore.Update{
		{Path: "name", Value: updateNameRequest.Name},
	})

	if err != nil {
		log.Printf("[Board] Failed to update name for board %s: %v", boardId, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to update name"})
	}

	return c.Status(200).JSON(fiber.Map{
		"message": "Successfully updated name",
	})
}

type Card struct {
	Name    string `json:"name" firestore:"name"`
	Price   int    `json:"price" firestore:"price"`
	Level   int    `json:"level" firestore:"level"`
	Icon    string `json:"icon" firestore:"icon"`
	Subtype string `json:"subtype" firestore:"subtype"`
}

type SaveBoardRequest struct {
	TopCards    []Card `json:"topCards"`
	BottomCards []Card `json:"bottomCards"`
	RightCards  []Card `json:"rightCards"`
	LeftCards   []Card `json:"leftCards"`
}

func SaveBoard(c *fiber.Ctx) error {
	boardId := c.Params("boardId")
	userId := c.Locals("user").(models.User).UID

	log.Printf("[Board] SaveBoard request for boardId: %s, userId: %s", boardId, userId)

	saveBoardRequest := &SaveBoardRequest{}

	if err := c.BodyParser(saveBoardRequest); err != nil {
		log.Printf("[Board] SaveBoard BodyParser error: %v", err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if err := v.ValidateStruct(saveBoardRequest,
		v.Field(&saveBoardRequest.TopCards, v.Length(0, 9)),
		v.Field(&saveBoardRequest.BottomCards, v.Length(0, 9)),
		v.Field(&saveBoardRequest.RightCards, v.Length(0, 9)),
		v.Field(&saveBoardRequest.LeftCards, v.Length(0, 9)),
	); err != nil {
		log.Printf("[Board] SaveBoard validation error for board %s: %v", boardId, err)
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request"})
	}

	fireStore := config.GetFirestoreClient()

	boardDetails, err := fireStore.Collection("boards").Doc(boardId).Get(c.Context())
	if err != nil {
		if status.Code(err) == codes.NotFound {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Board not found"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to get board details"})
	}

	if boardDetails.Data()["userId"] != userId {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "You are not authorized to save this board"})
	}

	_, err = fireStore.Collection("boards").Doc(boardId).Update(c.Context(), []firestore.Update{
		{Path: "topCards", Value: saveBoardRequest.TopCards},
		{Path: "bottomCards", Value: saveBoardRequest.BottomCards},
		{Path: "rightCards", Value: saveBoardRequest.RightCards},
		{Path: "leftCards", Value: saveBoardRequest.LeftCards},
		{Path: "userId", Value: userId},
	})

	if err != nil {
		log.Printf("[Board] Failed to save board %s: %v", boardId, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to save board"})
	}

	// Sync this board as a Monopoly theme so it appears in the theme selector (same collection/query as ListMonopolyThemes).
	boardName := "Custom Board"
	if n, ok := boardDetails.Data()["name"].(string); ok && n != "" {
		boardName = n
	}
	themeData := buildMonopolyThemeFromBoard(boardId, boardName, userId, saveBoardRequest)
	if themeData != nil {
		_, _ = fireStore.Collection("monopolyThemes").Doc(boardId).Set(c.Context(), themeData, firestore.MergeAll)
		data.InvalidateCustomMonopolyThemeCache(boardId)
	}

	return c.Status(200).JSON(fiber.Map{
		"message": "Successfully saved board",
	})
}

// buildMonopolyThemeFromBoard builds a Firestore document for monopolyThemes from SaveBoardRequest + corner cards.
func buildMonopolyThemeFromBoard(boardId, name, ownerId string, req *SaveBoardRequest) map[string]interface{} {
	cornerCards := []map[string]interface{}{
		{"name": "GO", "icon": "corner", "price": 0, "subtype": "corner"},
		{"name": "Jail", "icon": "corner", "price": 0, "subtype": "corner"},
		{"name": "Vacation", "icon": "corner", "price": 0, "subtype": "corner"},
		{"name": "Go to jail", "icon": "corner", "price": 0, "subtype": "corner"},
	}
	cardToMap := func(c Card) map[string]interface{} {
		subtype := c.Subtype
		if subtype == "" {
			subtype = "city"
		}
		return map[string]interface{}{"name": c.Name, "icon": c.Icon, "price": c.Price, "subtype": subtype}
	}
	directions := []map[string]interface{}{
		{"direction": "top", "cards": sliceToMapCards(req.TopCards, cardToMap)},
		{"direction": "right", "cards": sliceToMapCards(req.RightCards, cardToMap)},
		{"direction": "bottom", "cards": sliceToMapCards(req.BottomCards, cardToMap)},
		{"direction": "left", "cards": sliceToMapCards(req.LeftCards, cardToMap)},
		{"direction": "corner", "cards": cornerCards},
	}
	return map[string]interface{}{
		"themeId":    boardId,
		"name":       name,
		"ownerId":    ownerId,
		"directions": directions,
		"updatedAt":  time.Now(),
	}
}

func sliceToMapCards(cards []Card, f func(Card) map[string]interface{}) []map[string]interface{} {
	out := make([]map[string]interface{}, 0, len(cards))
	for _, c := range cards {
		out = append(out, f(c))
	}
	return out
}
