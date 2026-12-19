package controllers

import (
	"encoding/json"
	"log"
	"net/url"
	"os"
	"strconv"

	"github.com/go-resty/resty/v2"
	"github.com/gofiber/fiber/v2"
)

var KLIPY_API_URL string = "https://api.klipy.com/api/v1/"

type GIF struct {
	Id     string `json:"id"`
	Url    string `json:"url"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
}

func GetTrendingGifs(c *fiber.Ctx) error {
	apiKey := os.Getenv("KLIPY_API_KEY")
	if apiKey == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"error": "GIF service not configured",
		})
	}

	client := resty.New()

	resp, err := client.R().
		Get(KLIPY_API_URL + apiKey + "/gifs/trending?page=1&per_page=15&customer_id=" + "123" + "&format_filter=gif")

	if err != nil {
		log.Printf("[GIF] GetTrendingGifs request error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to get trending gifs",
		})
	}

	if resp.StatusCode() != 200 {
		log.Printf("[GIF] GetTrendingGifs API error: status=%d body=%s", resp.StatusCode(), string(resp.Body()))
		return c.Status(fiber.StatusBadGateway).JSON(fiber.Map{
			"error": "External service temporarily unavailable",
		})
	}

	// Define struct for parsing
	type KlipyGif struct {
		Id   int64 `json:"id"`
		File struct {
			Xs struct {
				Gif struct {
					Url    string `json:"url"`
					Width  int    `json:"width"`
					Height int    `json:"height"`
				} `json:"gif"`
			} `json:"xs"`
		} `json:"file"`
	}

	type KlipyData struct {
		Data []KlipyGif `json:"data"`
	}

	type KlipyResponse struct {
		Data KlipyData `json:"data"`
	}

	var result KlipyResponse
	if err := json.Unmarshal(resp.Body(), &result); err != nil {
		log.Printf("[GIF] GetTrendingGifs parse error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to parse response",
		})
	}

	var gifs []GIF
	for _, item := range result.Data.Data {
		gifs = append(gifs, GIF{
			Id:     strconv.FormatInt(item.Id, 10),
			Url:    item.File.Xs.Gif.Url,
			Width:  item.File.Xs.Gif.Width,
			Height: item.File.Xs.Gif.Height,
		})
	}

	return c.JSON(gifs)
}

func GetGifByQuery(c *fiber.Ctx) error {
	apiKey := os.Getenv("KLIPY_API_KEY")
	if apiKey == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"error": "GIF service not configured",
		})
	}

	query := c.Query("query")
	encodedQuery := url.QueryEscape(query)

	client := resty.New()
	resp, err := client.R().
		Get(KLIPY_API_URL + apiKey + "/gifs/search?page=1&per_page=15&q=" + encodedQuery + "&customer_id=" + "123" + "&format_filter=gif")

	if err != nil {
		log.Printf("[GIF] GetGifByQuery request error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to get gifs by query",
		})
	}

	if resp.StatusCode() != 200 {
		log.Printf("[GIF] GetGifByQuery API error: status=%d body=%s", resp.StatusCode(), string(resp.Body()))
		return c.Status(fiber.StatusBadGateway).JSON(fiber.Map{
			"error": "External service temporarily unavailable",
		})
	}

	// Define struct for parsing
	type KlipyGif struct {
		Id   int64 `json:"id"`
		File struct {
			Xs struct {
				Gif struct {
					Url    string `json:"url"`
					Width  int    `json:"width"`
					Height int    `json:"height"`
				} `json:"gif"`
			} `json:"xs"`
		} `json:"file"`
	}

	type KlipyData struct {
		Data []KlipyGif `json:"data"`
	}

	type KlipyResponse struct {
		Data KlipyData `json:"data"`
	}

	var result KlipyResponse
	if err := json.Unmarshal(resp.Body(), &result); err != nil {
		log.Printf("[GIF] GetGifByQuery parse error: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to parse response",
		})
	}

	var gifs []GIF
	for _, item := range result.Data.Data {
		gifs = append(gifs, GIF{
			Id:     strconv.FormatInt(item.Id, 10),
			Url:    item.File.Xs.Gif.Url,
			Width:  item.File.Xs.Gif.Width,
			Height: item.File.Xs.Gif.Height,
		})
	}

	return c.JSON(gifs)
}
