package routes

import (
	"roule/controllers"
	"roule/middleware"

	"github.com/gofiber/fiber/v2"
)

func UserRoutes(app fiber.Router) {
	app.Post("/create", controllers.CreateUser)
	app.Get("/results", middleware.UserMiddleware, controllers.GetUserResults)
}
