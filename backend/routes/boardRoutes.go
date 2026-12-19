package routes

import (
	"roule/controllers"
	"roule/middleware"

	"github.com/gofiber/fiber/v2"
)

func BoardRoutes(app fiber.Router) {
	// Create/save/update require a real (non-anonymous) user to avoid losing context.
	app.Post("/create", middleware.UserMiddleware, middleware.RealUserMiddleware, controllers.CreateBoard)
	app.Post("/match", middleware.UserMiddleware, controllers.MatchBoard) // Added MatchBoard route
	app.Get("/:boardId", middleware.UserMiddleware, controllers.GetBoard)
	app.Put("/save/:boardId", middleware.UserMiddleware, middleware.RealUserMiddleware, controllers.SaveBoard)
	app.Put("/update/:boardId", middleware.UserMiddleware, middleware.RealUserMiddleware, controllers.UpdateName)

	// Monopoly custom theme APIs — only real users can save custom themes.
	app.Post("/monopoly/themes", middleware.UserMiddleware, middleware.RealUserMiddleware, controllers.SaveMonopolyTheme)
	app.Get("/monopoly/themes", middleware.UserMiddleware, controllers.ListMonopolyThemes)
	app.Get("/monopoly/themes/:themeId", middleware.UserMiddleware, controllers.GetMonopolyThemeByID)
	app.Get("/monopoly/payment-check/:custom_board_id", middleware.UserMiddleware, controllers.CustomBoardPaymentCheck)
}
