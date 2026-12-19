package uno

import (
	pb "roule/proto"

	"github.com/gofiber/websocket/v2"
)

func UnoHandler(c *websocket.Conn, message *pb.Message) error {
	unoMsg := message.GetUno()

	action := unoMsg.GetActionType()

	switch action {
	case "PLAY_CARD_REQUEST":
		PlayCard(c, message)
	case "END_TURN_REQUEST":
		EndTurn(c)
	case "COLOR_REQUEST":
		ColorChange(c, message)
	case "DRAW_CARD_REQUEST":
		CardDrawer(c)
	case "FORGOT_TO_SAY_UNO_REQUEST":
		ForgotToSayUno(c, message)
	case "SAY_UNO_REQUEST":
		SayUno(c, message)
	case "END_GAME_REQUEST":
		EndGameHandler(c)
	case "CONTINUE_PLAYING_REQUEST":
		UnoContinePlayingHandler(c)
	}

	return nil
}
