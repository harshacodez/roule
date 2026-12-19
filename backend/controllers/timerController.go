package controllers

import (
	"log"
	"roule/controllers/gameControllers"
	"roule/controllers/gameControllers/monopoly"
	"roule/helpers"
)

func CentralTimeHandler(timer helpers.Timer) {
	switch timer.Type {
	case "auction":
		if err := monopoly.AuctionExpiration(timer.GameID); err != nil {
			log.Printf("[Timer] AuctionExpiration for game %s: %v", timer.GameID, err)
		}
	case "termination":
		gameControllers.GameTermination(timer.GameID)
	case "kick":
		gameControllers.KickTimerHandler(timer.GameID)
	}
}
