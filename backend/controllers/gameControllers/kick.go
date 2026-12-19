package gameControllers

import (
	"context"
	"errors"
	"fmt"
	"log"
	"roule/config"
	"roule/controllers/gameControllers/monopoly"
	"roule/controllers/gameControllers/uno"
	"roule/helpers"
	"roule/hub"
	"roule/models"
	pb "roule/proto"
	"time"

	"roule/controllers/gameControllers/ludo"

	"github.com/gofiber/websocket/v2"
	"github.com/redis/go-redis/v9"
	"github.com/thoas/go-funk"
)

// This file handles in-game votekick only (votes, timer, current-turn target).
// Lobby kick (host removes a player before game start, no timer) is in lobbyKick.go.

// performKickLogic is a helper to consistently handle kicking a player
func performKickLogic(ctx context.Context, h *hub.Hub, redisClient *redis.Client, gameId string, gameInfo *pb.GameInfo, kicked string) {
	for i, player := range gameInfo.Players {
		if player.Uid == kicked {
			// Clear properties
			ownedProperties := player.Owns
			gameInfo.Players[i].Owns = []int32{}

			// Remove from PositionStatus
			gameInfo.PositionStatus = funk.Filter(gameInfo.PositionStatus, func(ps *pb.PositionStatus) bool {
				return !funk.Contains(ownedProperties, *ps.Position)
			}).([]*pb.PositionStatus)

			player.IsKicked = true
			player.IsBankrupt = true

			if player.Uid == gameInfo.Host {
				// Assign new host
				for _, p := range gameInfo.Players {
					if p.Uid != kicked && !p.IsKicked && !p.IsBankrupt && !p.IsBot {
						gameInfo.Host = p.Uid
						break
					}
				}
			}
		}
	}

	msg := &pb.Message{
		Payload: &pb.Message_Kick{
			Kick: &pb.Kick{
				Kicked: kicked,
			},
		},
	}

	helpers.SetRedis(ctx, gameId, gameInfo)

	msgB, err := helpers.MarshalProto(msg)
	if err != nil {
		log.Printf("performKickLogic: Could not marshal message %s: %v", gameId, err)
		return
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: msgB,
	})

	if gameInfo.GameType == "ludo" {
		err = ludo.LudoEndTurnWithGameId(nil, gameId, ctx, redisClient, true)
	} else if gameInfo.GameType == "uno" {
		err = uno.UnoEndTurnWithGameId(nil, gameId, ctx, redisClient, true)
	} else {
		err = monopoly.MonopolyEndTurnByGameId(ctx, redisClient, gameId, nil, true)
	}
	if err != nil {
		log.Printf("performKickLogic: Could not end turn %s: %v", gameId, err)
	}
}

const kickCooldownDuration = 3 * time.Minute

func kickCooldownKey(gameId string) string {
	return gameId + ":kick_cooldown"
}

func sendKickError(h *hub.Hub, ctx context.Context, gameId string, targetUID string, msg string) {
	errMsg := helpers.ErrorHelper("Error", msg)
	resp := &pb.Message{Payload: &pb.Message_Error{Error: errMsg}}
	respB, err := helpers.MarshalProto(resp)
	if err != nil {
		return
	}
	h.Broadcast(ctx, hub.BroadcastRequest{GameID: gameId, Payload: respB, TargetUID: targetUID})
}

func VoteKickPlayer(c *websocket.Conn, message *pb.Message, ctx context.Context, redisClient *redis.Client, gameId string) error {

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("VoteKickPlayer: Could not get game %s: %v", gameId, err)
		return nil
	}

	h := hub.GetHub()

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("VoteKickPlayer: Could not unmarshal game %s: %v", gameId, err)
		return nil
	}

	voterUID := c.Locals("user").(models.User).UID
	kicked := message.GetKick().GetKicked()

	if kicked == "" {
		return errors.New("kicked player is required")
	}

	// --- Enforce: target must be the current turn player ---
	if gameInfo.GetCurrentPlayer() != kicked {
		sendKickError(h, ctx, gameId, voterUID, "You can only vote to remove the current turn player")
		return nil
	}

	// --- Can't vote to kick yourself ---
	if voterUID == kicked {
		sendKickError(h, ctx, gameId, voterUID, "You can't vote to remove yourself")
		return nil
	}

	// --- Count real players and check if the target is online ---
	// Count all non-kicked, non-bankrupt, non-bot players regardless of online status.
	// Using IsOnline here would miscount players who briefly disconnected or whose flag
	// hasn't been set yet in Redis, causing the check to falsely block a 3-player game.
	var realPlayerCount int
	var targetIsOnline bool
	for _, p := range gameInfo.Players {
		if !p.IsKicked && !p.IsBankrupt && !p.IsBot {
			realPlayerCount++
		}
		if p.Uid == kicked {
			targetIsOnline = p.IsOnline
		}
	}
	// Don't allow kicking an active (online) player when only 2 remain — it would let
	// the sole voter claim victory over an opponent who is still playing.
	// Exception: if the target is offline the remaining player is stuck with no way to
	// progress, so allow the kick regardless of how many players are left.
	if realPlayerCount <= 2 && targetIsOnline {
		sendKickError(h, ctx, gameId, voterUID, "Vote to remove is not available when only two active players remain")
		return nil
	}

	// --- Check cooldown ---
	cooldownTTL, err := redisClient.TTL(ctx, kickCooldownKey(gameId)).Result()
	if err == nil && cooldownTTL > 0 {
		secs := int(cooldownTTL.Seconds())
		sendKickError(h, ctx, gameId, voterUID, fmt.Sprintf("Vote on cooldown. Try again in %d seconds", secs))
		return nil
	}

	// --- Build voter pool: online, in-game, not the target, not bots ---
	var eligibleVoters []string
	var votedPlayers []string

	for _, player := range gameInfo.Players {
		if player.IsOnline && player.Uid != kicked && !player.IsKicked && !player.IsBankrupt && !player.IsBot {
			eligibleVoters = append(eligibleVoters, player.Uid)
		}
		if player.Uid == kicked {
			votedPlayers = append(votedPlayers, player.VotedPlayers...)
		}
	}

	// --- Need at least 1 eligible voter ---
	if len(eligibleVoters) == 0 {
		sendKickError(h, ctx, gameId, voterUID, "Not enough players to start a vote")
		return nil
	}

	// --- Voter must be eligible (online, not kicked/bankrupt, not bot) ---
	if !funk.Contains(eligibleVoters, voterUID) {
		sendKickError(h, ctx, gameId, voterUID, "You are not eligible to vote")
		return nil
	}

	// --- Check duplicate vote ---
	if funk.Contains(votedPlayers, voterUID) {
		sendKickError(h, ctx, gameId, voterUID, "You have already voted to kick this player")
		return nil
	}

	// --- Record vote ---
	votedPlayers = append(votedPlayers, voterUID)
	for _, player := range gameInfo.Players {
		if player.Uid == kicked {
			player.VotedPlayers = votedPlayers
			break
		}
	}

	// --- Start timer on first vote ---
	if len(votedPlayers) == 1 {
		helpers.Timers().Start(gameId, "kick", 2*time.Minute)
	}

	// --- Check if unanimity reached ---
	diffArr, _ := funk.Difference(eligibleVoters, votedPlayers)

	if len(diffArr.([]string)) == 0 {
		// Unanimous vote reached:
		// - Do NOT kick immediately (to prevent abuse of democracy).
		// - Keep the kick timer running; if the player does NOT play their turn
		//   before the timer expires, KickTimerHandler will perform the kick.
		// - Just broadcast the updated unanimous vote count so UI can show it.
	}

	votes := len(votedPlayers)

	msg := &pb.Message{
		Payload: &pb.Message_Kick{
			Kick: &pb.Kick{
				Votes: &pb.VoteUpdate{
					Votes:  int32(votes),
					Kicked: kicked,
					Voter:  voterUID,
				},
			},
		},
	}

	helpers.SetRedis(ctx, gameId, &gameInfo)

	msgB, err := helpers.MarshalProto(msg)
	if err != nil {
		log.Printf("VoteKickPlayer: Could not marshal message %s: %v", gameId, err)
		return nil
	}

	h.Broadcast(ctx, hub.BroadcastRequest{
		GameID:  gameId,
		Payload: msgB,
	})

	return nil
}

func KickTimerHandler(gameId string) {

	ctx := context.Background()
	redisClient := config.GetRedisClient()

	game, err := redisClient.Get(ctx, gameId).Result()
	if err != nil {
		log.Printf("KickTimerHandler: Could not get game %s: %v", gameId, err)
		return
	}

	h := hub.GetHub()

	var gameInfo pb.GameInfo
	err = helpers.UnmarshalProto([]byte(game), &gameInfo)
	if err != nil {
		log.Printf("KickTimerHandler: Could not unmarshal game %s: %v", gameId, err)
		return
	}

	var kickedPlayerUid string
	var votedPlayers []string

	for i := range gameInfo.Players {
		if len(gameInfo.Players[i].VotedPlayers) > 0 {
			// There can only be one active vote target at a time (current player),
			// but guard against multiple by taking the first.
			if kickedPlayerUid == "" {
				kickedPlayerUid = gameInfo.Players[i].Uid
				votedPlayers = append(votedPlayers, gameInfo.Players[i].VotedPlayers...)
			}
			// Clear votes regardless of outcome.
			gameInfo.Players[i].VotedPlayers = []string{}
		}
	}

	if kickedPlayerUid == "" {
		return
	}

	// Recompute the eligible voter pool at expiry to mirror VoteKickPlayer logic.
	var eligibleVoters []string
	for _, player := range gameInfo.Players {
		if player.IsOnline && player.Uid != kickedPlayerUid && !player.IsKicked && !player.IsBankrupt && !player.IsBot {
			eligibleVoters = append(eligibleVoters, player.Uid)
		}
	}

	// If no one is eligible anymore, treat as a failed vote and just apply cooldown.
	if len(eligibleVoters) == 0 {
		redisClient.Set(ctx, kickCooldownKey(gameId), "1", kickCooldownDuration)
	} else {
		diffArr, _ := funk.Difference(eligibleVoters, votedPlayers)

		if len(diffArr.([]string)) == 0 {
			// All eligible voters still agree at the time the timer expires
			// AND the target has not played their turn (their votes would
			// have been cleared by turn cleanup). Perform the actual kick.
			performKickLogic(ctx, h, redisClient, gameId, &gameInfo, kickedPlayerUid)
		} else {
			// Voting did not remain unanimous until expiry → failed vote.
			// Apply cooldown so a new vote can't start immediately.
			redisClient.Set(ctx, kickCooldownKey(gameId), "1", kickCooldownDuration)
		}
	}

	err = helpers.SetRedis(ctx, gameId, &gameInfo)
	if err != nil {
		log.Printf("KickTimerHandler: Could not update redis %s: %v", gameId, err)
	}
}
