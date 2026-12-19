package routes

import (
	"roule/controllers"
	"roule/middleware"

	"github.com/gofiber/fiber/v2"
)

// DebugRoutes wires up testing-only endpoints for manipulating game state.
// These routes are:
// - Authenticated (UserMiddleware)
// - Wrapped in DebugGuardMiddleware (env + secret)
func DebugRoutes(app fiber.Router) {
	app.Use(middleware.UserMiddleware)
	app.Use(middleware.DebugGuardMiddleware)

	// PATCH/POST is more flexible for JSON bodies; we use POST for simplicity.
	app.Post("/game/:id/state", controllers.DebugUpdateGameState)

	// Monopoly custom theme APIs are also exposed under /debug for now so we
	// can iterate quickly while keeping them behind DebugGuardMiddleware.
	// app.Post("/monopoly/themes", controllers.SaveMonopolyTheme)
	// app.Get("/monopoly/themes", controllers.ListMonopolyThemes)
}
