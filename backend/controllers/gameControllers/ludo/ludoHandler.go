package ludo

import (
	"context"
	"log"
	"roule/config"
	"roule/helpers"
	"roule/hub"
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
)

func LudoHandler(c *websocket.Conn, message *pb.Message) error {

	actionType := message.GetLudo().GetActionType()
	gameId := c.Params("id")
	h := hub.GetHub()

	redisClient := config.GetRedisClient()
	ctx := context.Background()

	// END_GAME_REQUEST and CONTINUE_PLAYING_REQUEST are handled by handlers that acquire
	// their own lock. We must not hold the lock here, or they would block (same game lock).
	if actionType == "END_GAME_REQUEST" {
		return EndGameHandler(c)
	}
	if actionType == "CONTINUE_PLAYING_REQUEST" {
		return ContinuePlayingHandler(c)
	}

	lock, err := helpers.Lock(ctx, redisClient, gameId)
	if err != nil {
		log.Printf("Could not acquire lock for game %s: %v", gameId, err)
		return nil
	}
	defer lock.Unlock(ctx)
	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("Could not get game %s: %v", gameId, err)
		return nil
	}
	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	switch actionType {
	case "POSITION_UPDATE_REQUEST":
		currentColor := helpers.GetPlayerColor(gameInfo.LudoPlayers, *gameInfo.CurrentPlayer)
		playable := helpers.PlayableTokensForDice(gameInfo.LudoTokens, currentColor, gameInfo.DiceValue)
		MoveToken(c, gameId, &gameInfo, message.GetLudo().GetLudoToken().GetTokenId(), playable, "")
	case "DICE_REQUEST":
		RollDice(c, message, h, &gameInfo)
	}

	return nil
}
