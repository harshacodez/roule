import { game, message } from '@/proto/generated'
import { SocketSender } from '@/helpers/sockets'

/**
 * Send a request for the host to kick a player from the lobby
 * Only the host can use this, and only before the game starts
 */
export function kickPlayerFromLobby(playerUid: string) {
  const msg = message.Message.create({
    gameInfo: game.GameInfo.create({
      messageType: 'KICK_PLAYER_REQUEST',
      disconnectedPlayer: playerUid,
    }),
  })

  SocketSender(msg)
}

/**
 * Send a request to leave the lobby voluntarily
 * This can be used by any player before the game starts
 */
export function leaveLobby() {
  const msg = message.Message.create({
    gameInfo: game.GameInfo.create({
      messageType: 'LEAVE_LOBBY_REQUEST',
    }),
  })

  SocketSender(msg)
}
