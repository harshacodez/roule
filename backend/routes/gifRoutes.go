package routes

import (
	"roule/controllers"

	"github.com/gofiber/fiber/v2"
)

func GifRoutes(app fiber.Router) {
	app.Get("/trending", controllers.GetTrendingGifs)
	app.Get("/search", controllers.GetGifByQuery)
}
