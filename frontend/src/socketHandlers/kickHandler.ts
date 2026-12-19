import { message } from "@/proto/generated";
import { SocketSender } from "@/helpers/sockets";
import useGameStore from "@/stores/gameStore";
import { logStore } from "@/stores/logStore";
import { useUserStore } from "@/stores/userStore";
import { useMonopolyStore } from "@/stores/monopolyStore";
import { toast } from "sonner";


function voteKickSender() {
  const currentPlayerUid = useGameStore.getState().currentPlayerUid;
  const currentTurnPlayer = useGameStore.getState().players.find(p => p.uid === currentPlayerUid);
  const currentUser = useUserStore.getState().user;
  const currentUserPlayer = useGameStore.getState().players.find(p => p.uid === currentUser?.id);

  const msg = message.Message.create({
    kick: {
      kicked: currentPlayerUid,
    }
  })

  SocketSender(msg);

  if (currentUserPlayer && currentTurnPlayer) {
    logStore.addLog({
      type: 'VOTE_KICK',
      playerId: currentUser?.id || '',
      playerName: currentUserPlayer.name || 'Unknown',
      message: `voted to kick ${currentTurnPlayer.name}`,
      details: {
        votedFor: currentPlayerUid || undefined,
        votedForName: currentTurnPlayer.name,
      }
    });
  }
}

function handleKickResponse(msg: message.Message) {
  if (msg.kick?.kicked) {
    const kickedPlayerId = msg.kick.kicked;
    const kickedPlayer = useGameStore.getState().players.find(p => p.uid === kickedPlayerId);
    const currentUserId = useUserStore.getState().user?.id;

    if (kickedPlayer) {
      logStore.addLog({
        type: 'KICK',
        playerId: kickedPlayerId,
        playerName: kickedPlayer.name || 'Unknown',
        message: `has been kicked out`,
      });
    }

    useGameStore.getState().setPlayerKicked(kickedPlayerId);
    useGameStore.getState().clearKickVotes(kickedPlayerId);

    // Show a toast to everyone; the kicked player gets a persistent one
    if (kickedPlayerId === currentUserId) {
      useGameStore.getState().setShowKickedModal(true);
    } else {
      toast.info(`${kickedPlayer?.name ?? 'A player'} has been removed from the game`);
    }

    if (useGameStore.getState().currentGame === 'monopoly') {
      const monopolyStore = useMonopolyStore.getState()
      const gameStore = useGameStore.getState()
      const ownedProperties = gameStore.getPlayerProperties(kickedPlayerId)

      monopolyStore.removePropertiesFromPlayer(kickedPlayerId, ownedProperties)
      gameStore.setPlayerOwns(kickedPlayerId, [])

      ownedProperties.forEach(pos => {
        monopolyStore.removePositionStatus(pos)
      })
    }
  } else if (msg.kick?.votes) {
    const kickedPlayer = msg.kick.votes.kicked;
    const voteCount = msg.kick.votes.votes;

    if (kickedPlayer && typeof voteCount === 'number') {
      if (voteCount === 0) {
        useGameStore.getState().clearKickVotes(kickedPlayer);
        useGameStore.getState().clearKickTimer();
        useGameStore.getState().startKickCooldown();
      } else {
        useGameStore.getState().updateKickVote(kickedPlayer, voteCount);
      }
    }
  }
}

export { voteKickSender, handleKickResponse };
