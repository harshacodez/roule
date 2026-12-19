import { game, message } from "@/proto/generated";
import { useUserStore } from "@/stores/userStore";
import { getCurrentUser } from "@/firebase/firebase";
import { useStarterStore } from "@/stores/starterStore";
import { getRandomName } from "@/helpers/getRandomName";

export async function JoinGame(gameSocket: WebSocket, gameId: string) {
  const user = await getCurrentUser();

  const rawName = (localStorage.getItem("preferredName") ?? useUserStore.getState().user?.name ?? "").trim();
  const name = rawName || getRandomName();

  const playerData = game.Player.create({
    name,
    color: useStarterStore.getState().color,
    image: useUserStore.getState().user.image,
    uid: user?.uid,
    score: 0,
    token: useStarterStore.getState().token,
  });

  const joinGameData = game.GameInfo.create({
    gameId: gameId,
    messageType: "JOIN_GAME_REQUEST",
    joinedPlayer: playerData,
  });

  const wrapper = message.Message.create({
    gameInfo: joinGameData,
  });

  const encodedData = message.Message.encode(wrapper).finish();

  gameSocket.send(encodedData);
}

export async function AddBot(gameSocket: WebSocket, gameId: string, botColor: string) {
  const playerData = game.Player.create({
    name: getRandomName(),
    color: botColor,
    isBot: true,
  })

  const joinGameData = game.GameInfo.create({
    gameId: gameId,
    messageType: "BOT_JOIN_REQUEST",
    joinedPlayer: playerData,
  });

  const wrapper = message.Message.create({
    gameInfo: joinGameData,
  });

  const encodedData = message.Message.encode(wrapper).finish();

  gameSocket.send(encodedData);
}