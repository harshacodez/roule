import { BACKEND_URL, SOCKET_URL } from '@/constants'
import { getCurrentUser } from '@/firebase/firebase'
import { LudoMaster } from '@/gameHandlers/ludoHandler'
import { MonopolyMaster } from '@/gameHandlers/monopolyHandlers'
import { UnoMaster } from '@/gameHandlers/unoHandler'
import { chat, message, game } from '@/proto/generated'
import { ChatHandler } from '@/socketHandlers/chatHandler'
import { handleStartErrors } from '@/socketHandlers/errorHandlers'
import { GameInfoHandler } from '@/socketHandlers/gameInfo'
import { JoinGame } from '@/socketHandlers/joinGame'
import StartGame from '@/socketHandlers/startGame'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { useUserStore } from '@/stores/userStore'
import { handleKickResponse } from '@/socketHandlers/kickHandler'
import { useLogStore } from '@/stores/logStore'
import { CustomizationHandler } from '@/socketHandlers/customizationHandler'

// Singleton WebSocket for the active game session — lives outside React so
// component re-renders never recreate it. Use connectToGame / disconnectFromGame only.
// Avoid effect deps on unstable identities (e.g. react-router navigate) or the socket will churn.
let gameSocket: WebSocket | null = null
let currentGameId: string | null = null
let isConnecting = false
/** Serialized connect attempts — callers await instead of being dropped while `isConnecting`. */
let connectWork: Promise<void> | null = null
/** Bumped in `disconnectFromGame` so in-flight `getCurrentUser` cannot attach a zombie socket. */
let connectGeneration = 0
let reconnectAttempts = 0
let maxReconnectAttempts = 10
let reconnectTimeout: NodeJS.Timeout | null = null
let messageQueue: Uint8Array[] = []
const MAX_QUEUED_MESSAGES = 200

/** Monopoly: don’t leave the roll button soft-locked after disconnect / failed socket. */
function clearMonopolyDiceAwaiting() {
  try {
    useMonopolyStore.getState().setDiceAwaitingServer(false)
  } catch {
    /* ignore */
  }
}

const enqueueMessage = (encodedData: Uint8Array) => {
  if (messageQueue.length >= MAX_QUEUED_MESSAGES) {
    messageQueue.shift()
  }
  messageQueue.push(encodedData)
}

const flushMessageQueue = () => {
  if (!gameSocket || gameSocket.readyState !== WebSocket.OPEN) return
  if (messageQueue.length === 0) return
  console.log(`Connected! Flushing ${messageQueue.length} queued messages...`)
  while (messageQueue.length > 0) {
    const next = messageQueue.shift()
    if (!next) continue
    try {
      gameSocket.send(next)
    } catch (error) {
      console.error('Failed to flush queued socket message:', error)
      // Put it back at the front and stop; socket likely degraded.
      messageQueue.unshift(next)
      break
    }
  }
}

// Backend health check
const checkBackendHealth = async (): Promise<boolean> => {
  try {
    // Create an AbortController for timeout functionality
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3000) // 3 second timeout

    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    })

    clearTimeout(timeoutId)
    return response.ok
  } catch (error) {
    console.error('Backend health check failed:', error)
    // Try a simple ping to see if server is responding at all
    try {
      await fetch(`${BACKEND_URL}/`, {
        method: 'GET',
        signal: AbortSignal.timeout(2000),
      })
      console.log('✅ Backend server is responding, /health endpoint might not exist')
      return true // Server is up, just no /health endpoint
    } catch (pingError) {
      console.error('❌ Backend server is completely unreachable:', pingError)
      return false
    }
  }
}

export { gameSocket as Socket }


let listenersSetup = false
const setupAutoReconnectListeners = () => {
  if (listenersSetup || typeof window === 'undefined') return
  listenersSetup = true

  const handleReconnect = () => {
    if (currentGameId && (!gameSocket || gameSocket.readyState !== WebSocket.OPEN) && !isConnecting) {
      console.log('Auto-reconnecting due to network/visibility change')
      connectToGame(currentGameId)
    }
  }

  window.addEventListener('online', handleReconnect)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') handleReconnect()
  })
}

const performGameSocketConnect = async (gameId: string) => {
  const gen = connectGeneration
  try {
    isConnecting = true

    // New room/session should not inherit stale queued actions.
    if (currentGameId && currentGameId !== gameId) {
      messageQueue = []
    }

    // Clear logs from any previous session
    useLogStore.getState().clearLogs()

    // Clear any pending reconnection timeout
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout)
      reconnectTimeout = null
    }

    // Close existing connection if any
    if (gameSocket && gameSocket.readyState !== WebSocket.CLOSED) {
      gameSocket.close(1000, 'Reconnecting')
    }

    const user = await getCurrentUser()
    const idToken = await user?.getIdToken()

    if (gen !== connectGeneration) {
      isConnecting = false
      return
    }

    console.log(
      `Attempting to connect to WebSocket (attempt ${reconnectAttempts + 1
      }/${maxReconnectAttempts})...`
    )
    const socket = new WebSocket(`${SOCKET_URL}/game/${gameId}`, idToken)
    if (gen !== connectGeneration) {
      socket.close(1000, 'Aborted')
      isConnecting = false
      return
    }
    gameSocket = socket
    currentGameId = gameId

    socket.binaryType = 'blob'

    // Add connection timeout
    const connectionTimeout = setTimeout(() => {
      if (socket.readyState === WebSocket.CONNECTING) {
        console.error('WebSocket connection timeout')
        socket.close()
        isConnecting = false
      }
    }, 5000) // 5 second timeout

    socket.onopen = () => {
      console.log('Connected to game WebSocket')
      clearTimeout(connectionTimeout)
      isConnecting = false
      reconnectAttempts = 0 // Reset on successful connection
      // Notify UI that socket is connected
      useGameStore.getState().setConnectionStatus('connected')
      flushMessageQueue()
      window.dispatchEvent(new CustomEvent('websocketConnected', { detail: { gameId } }))
    }

    socket.onmessage = async (event) => {
      try {
        const buf =
          event.data instanceof ArrayBuffer
            ? new Uint8Array(event.data)
            : new Uint8Array(await event.data.arrayBuffer())
        const msg = message.Message.decode(buf)

        if (msg.gameInfo?.messageType == "DISCONNECT_RESPONSE" && msg.gameInfo.host) {
          useGameStore.getState().setHost(msg.gameInfo.host!);
        }

        if (msg.gameInfo?.messageType == "KICK_PLAYER_RESPONSE" && msg.gameInfo.host) {
          useGameStore.getState().setHost(msg.gameInfo.host!);
        }

        if (msg.error) {
          handleStartErrors(msg.error)
        } else if (msg.gameInfo) {
          if (msg.gameInfo.messageType === 'GAME_OVER') {
            socket.close(1000, 'Game over')
          }
          GameInfoHandler(msg.gameInfo, gameId)
        } else if (msg.chat) {
          try {
            ChatHandler(msg.chat)
          } catch (chatError) {
            console.warn('Error processing chat message:', chatError)
          }
        } else if (msg.customization) {
          CustomizationHandler(msg.customization)
        } else if (msg.monopoly) {
          try {
            MonopolyMaster(msg)
          } catch (monopolyError) {
            console.warn('Error processing monopoly message:', monopolyError)
          }
        } else if (msg.uno) {
          try {
            UnoMaster(msg)
          } catch (unoError) {
            console.warn('Error processing uno message:', unoError)
          }
        } else if (msg.ludo) {
          try {
            // Do not overwrite currentPlayer on WIN_RESPONSE or END_GAME_RESPONSE — turn was already advanced in MOVE_RESPONSE.
            const action = msg.ludo.actionType
            if (msg.ludo.currentPlayer && action !== 'WIN_RESPONSE' && action !== 'END_GAME_RESPONSE') {
              useGameStore.getState().setCurrentPlayerUid(msg.ludo.currentPlayer)
            }
            LudoMaster(msg)
          } catch (ludoError) {
            console.warn('Error processing ludo message:', ludoError)
          }
        } else if (msg.kick) {
          try {
            handleKickResponse(msg)
          } catch (kickError) {
            console.warn('Error processing kick message:', kickError)
          }
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error)
      }
    }

    socket.addEventListener('error', (event) => {
      console.error('WebSocket error:', event)
      clearTimeout(connectionTimeout)
      isConnecting = false
    })

    socket.addEventListener('close', (event) => {
      console.log('WebSocket closed:', event.code, event.reason)
      clearTimeout(connectionTimeout)
      isConnecting = false

      // If normal closure (1000), just mark as disconnected and return
      if (event.code === 1000) {
        useGameStore.getState().setConnectionStatus('disconnected')
        clearMonopolyDiceAwaiting()
        return
      }

      // Only determine if it's a permanent error for logging/dispatch purposes
      const permanentErrorCodes = [1001, 1003, 1008, 1011]
      const isCustomError = event.code >= 4000 && event.code <= 4999
      const isPermanentError = permanentErrorCodes.includes(event.code) || isCustomError

      if (isPermanentError || event.reason.toLowerCase().includes('not found')) {
        console.error(
          `Connection permanently closed: ${event.reason || 'Game not found or access denied'}`
        )
        useGameStore.getState().setConnectionStatus('disconnected')
        clearMonopolyDiceAwaiting()

        // Notify the UI that the game is not accessible
        window.dispatchEvent(
          new CustomEvent('websocketPermanentError', {
            detail: {
              gameId,
              code: event.code,
              reason: event.reason || 'Game not found or access denied',
            },
          })
        )
      } else {
        // For non-permanent errors, try to reconnect
        if (reconnectAttempts < maxReconnectAttempts) {
          console.log('Connection closed (non-permanent). Reconnecting...')
          useGameStore.getState().setConnectionStatus('reconnecting')
          clearMonopolyDiceAwaiting()

          const timeout = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000)
          console.log(`Reconnecting in ${timeout}ms...`)
          reconnectTimeout = setTimeout(() => {
            reconnectAttempts++
            connectToGame(gameId)
          }, timeout)
        } else {
          console.error('Max reconnect attempts reached')
          useGameStore.getState().setConnectionStatus('disconnected')
          clearMonopolyDiceAwaiting()

          window.dispatchEvent(
            new CustomEvent('websocketReconnectFailed', {
              detail: {
                gameId,
                code: event.code,
                reason: 'Max reconnect attempts reached',
              },
            })
          )
        }
      }
    })
  } catch (error) {
    console.error('Failed to establish WebSocket connection:', error)
    isConnecting = false
  }
}

const connectToGame = async (gameId: string) => {
  setupAutoReconnectListeners()

  if (gameSocket && gameSocket.readyState === WebSocket.OPEN && currentGameId === gameId) {
    console.log('Already connected to this game')
    return
  }

  while (connectWork) {
    try {
      await connectWork
    } catch {
      /* previous attempt failed — allow this caller to try */
    }
  }

  if (gameSocket && gameSocket.readyState === WebSocket.OPEN && currentGameId === gameId) {
    return
  }

  connectWork = performGameSocketConnect(gameId)
  try {
    await connectWork
  } finally {
    connectWork = null
  }
}

const startGame = async (gameSlug: string) => {
  if (gameSocket) {
    StartGame(gameSocket, gameSlug)
  }
}

const joinGame = async () => {
  if (gameSocket && currentGameId && gameSocket.readyState === WebSocket.OPEN) {
    JoinGame(gameSocket, currentGameId)
  } else {
    console.warn('Cannot join game: WebSocket is not connected')
  }
}

// Check if socket is connected
const isSocketConnected = () => {
  return gameSocket !== null && gameSocket.readyState === WebSocket.OPEN
}

async function SendChatMessage(contents: string) {
  const currentUser = await getCurrentUser()

  const msg = chat.Chat.create({
    name: localStorage.getItem('preferredName') ?? useUserStore.getState().user.name,
    uid: currentUser?.uid,
    message: contents,
  })

  const wrapper = message.Message.create({
    chat: msg,
  })

  await SocketSender(wrapper)
}

function SendCustomization(updates: { token?: string, color?: string, dice?: string, deck?: string, theme?: string }) {
  const msg = message.Message.create({
    customization: game.Customization.create({
      customizationType: updates.theme ? 'theme_update' : 'update',
      token: updates.token,
      color: updates.color,
      dice: updates.dice,
      deck: updates.deck,
      theme: updates.theme,
    })
  })
  void SocketSender(msg)
}

// Add a function to disconnect cleanly
const disconnectFromGame = () => {
  connectGeneration++
  clearMonopolyDiceAwaiting()

  // Clear any pending reconnection attempts
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout)
    reconnectTimeout = null
  }

  // Set to max attempts to prevent any automatic reconnections
  reconnectAttempts = maxReconnectAttempts

  if (gameSocket) {
    gameSocket.close(1000, 'User disconnected')
    gameSocket = null
  }

  useGameStore.getState().setConnectionStatus('disconnected')
  useLogStore.getState().clearLogs()
  messageQueue = []
  currentGameId = null
  isConnecting = false

  // Reset after a delay to allow future manual connections
  setTimeout(() => {
    reconnectAttempts = 0
  }, 1000)
}

// Socket connect timeout in `connectToGame` is 5s; default retries should
// align with that so we don't fail messages prematurely.
async function SocketSender(msg: message.Message, maxRetries = 10, retryDelay = 500) {
  const encodedData = message.Message.encode(msg).finish()

  const waitForOpen = (timeoutMs: number): Promise<boolean> => {
    if (!gameSocket) return Promise.resolve(false)
    if (gameSocket.readyState === WebSocket.OPEN) return Promise.resolve(true)
    if (gameSocket.readyState === WebSocket.CLOSED) return Promise.resolve(false)
    // Capture the socket instance for this wait window.
    const socketAtCall = gameSocket

    return new Promise((resolve) => {
      const t = setTimeout(() => resolve(false), timeoutMs)

      const cleanup = (result: boolean) => {
        clearTimeout(t)
        socketAtCall.removeEventListener('open', onOpen)
        socketAtCall.removeEventListener('close', onClose)
        socketAtCall.removeEventListener('error', onError)
        resolve(result)
      }

      const onOpen = () => cleanup(true)
      const onClose = () => cleanup(false)
      const onError = () => cleanup(false)

      socketAtCall.addEventListener('open', onOpen, { once: true })
      socketAtCall.addEventListener('close', onClose, { once: true })
      socketAtCall.addEventListener('error', onError, { once: true })
    })
  }

  let retries = 0
  const totalWait = maxRetries * retryDelay

  while (retries < maxRetries) {
    // No socket instance yet (connect still in flight or never started) — don't spin 10×; queue.
    if (!gameSocket) {
      enqueueMessage(encodedData)
      return true
    }

    const rs = gameSocket.readyState

    if (rs === WebSocket.OPEN) {
      try {
        gameSocket.send(encodedData)
        return true
      } catch (error) {
        console.error('Error sending WebSocket message:', error)
        return false
      }
    }

    if (rs === WebSocket.CLOSED || rs === WebSocket.CLOSING) {
      console.warn('Socket closed, queuing message until reconnect')
      enqueueMessage(encodedData)
      return true
    }

    // CONNECTING: wait for open (with timeout) instead of a blind retry loop
    if (rs === WebSocket.CONNECTING) {
      const remaining = totalWait - retries * retryDelay
      if (remaining <= 0) break
      const ok = await waitForOpen(Math.min(remaining, retryDelay * 2))
      if (ok) {
        try {
          gameSocket.send(encodedData)
          return true
        } catch (error) {
          console.error('Error sending WebSocket message:', error)
          return false
        }
      }
    }

    retries++
  }

  console.warn('Socket not ready after retries, queuing message')
  enqueueMessage(encodedData)
  return true
}

export {
  checkBackendHealth,
  connectToGame,
  disconnectFromGame,
  isSocketConnected,
  joinGame,
  SendChatMessage,
  SendCustomization,
  SocketSender,
  startGame,
}
