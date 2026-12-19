package routes

import (
	"roule/controllers"
	"roule/middleware"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/websocket/v2"
)

func GameRoutes(app fiber.Router) {

	app.Get("/:id", func(c *fiber.Ctx) error {
		if websocket.IsWebSocketUpgrade(c) {
			c.Locals("allowed", true)
			return c.Next()
		}
		return fiber.ErrUpgradeRequired
	}, middleware.SocketAuthMiddleware, websocket.New(controllers.GameController)) // Wrap your WebSocket handler with websocket.New

	app.Post("/create", middleware.UserMiddleware, controllers.CreateGame)

	app.Get("/players/:id", middleware.UserMiddleware, controllers.GetPlayers)
	app.Get("/results/:gameId", middleware.UserMiddleware, controllers.GetResults)
	app.Get("/results/:gameId/rewards", middleware.UserMiddleware, controllers.GetResultRewardPreview)
	app.Post("/results/:gameId/rewards/claim", middleware.UserMiddleware, controllers.ClaimResultRewards)
}
