import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { formatHex, parse } from 'culori'
import type { User } from 'firebase/auth'
import { apiGet } from '@/lib/api'

import { BACKEND_URL } from '@/constants'
import { urlSlugToApiSlug } from '@/constants/gameSlugs'
import { getCurrentUser } from '@/firebase/firebase'
import { getPlayers } from '@/helpers/gameHelpers'
import { getRandomName } from '@/helpers/getRandomName'
import {
  connectToGame,
  disconnectFromGame,
  isSocketConnected,
  joinGame,
  Socket,
  SocketSender,
  startGame,
  SendCustomization,
} from '@/helpers/sockets'
import { unlockGameAudio } from '@/helpers/sfx'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { game, message } from '@/proto/generated'
import useGameStore from '@/stores/gameStore'
import { useStarterStore } from '@/stores/starterStore'
import { useUserStore } from '@/stores/userStore'
import { kickPlayerFromLobby, leaveLobby } from '@/socketHandlers/lobbyActions'
import { AddBot } from '@/socketHandlers/joinGame'

// Available color presets
const COLOR_PRESETS = [
  '#FF3B30',
  '#FF9500',
  '#FFCC00',
  '#4CD964',
  '#5AC8FA',
  '#007AFF',
  '#5856D6',
  '#FF2D55',
  '#8E8E93',
  '#EFEFF4',
  '#E5E5EA',
]

export function useLobbyLogic() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [actionState, setActionState] = useState<'joining' | 'starting' | null>(null)
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('preferredName') || '')
  const [socketConnected, setSocketConnected] = useState(false)
  
  const startError = useGameStore((s) => s.startError)
  const host = useGameStore((s) => s.host)
  const setUserName = useUserStore((s) => s.setUserName)
  const storeUser = useUserStore((s) => s.user)
  const setUserColor = useUserStore((s) => s.setUserColor)
  const maxPlayers = useStarterStore((s) => s.maxPlayers)
  const setGameType = useStarterStore((s) => s.setGameType)
  const setGameId = useStarterStore((s) => s.setGameId)
  const setMaxPlayers = useStarterStore((s) => s.setMaxPlayers)
  const isBotMode = useStarterStore((s) => s.isBotMode)
  const setBotMode = useStarterStore((s) => s.setBotMode)
  const setStarterColor = useStarterStore((s) => s.setColor)
  const setStarterToken = useStarterStore((s) => s.setToken)
  const [dice] = useLocalStorage('dice')
  const navigate = useNavigate()
  /** Stable for effects — `navigate` identity changes can churn lobby WebSocket connect/disconnect. */
  const navigateRef = useRef(navigate)
  navigateRef.current = navigate
  const { gameId, gameSlug } = useParams()
  const players = useGameStore((s) => s.players)

  const hasAutoSelectedColor = useRef(false)
  const hasValidatedName = useRef(false)
  const userHasEditedName = useRef(false)

  // Memoize the dice value
  const diceDefaultValue = useMemo(() => Math.floor(Math.random() * 6) + 1, [])

  // Derived state
  const takenColors = useMemo(() => {
    return players
      .filter((p) => p.uid !== user?.uid)
      .map((p) => p.color)
      .filter(Boolean)
  }, [players, user?.uid])

  const hasJoined = useMemo(() => players.some((p) => p.uid === user?.uid), [players, user])
  const isHost = host === user?.uid
  const gameName = gameSlug?.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ?? 'Game'
  const showDice = gameSlug === 'ludo' || gameSlug === 'tycoon'
  const apiSlug = urlSlugToApiSlug(gameSlug) ?? gameSlug ?? ''

  // Helpers
  const isColorTaken = useCallback((color: string) => {
    return takenColors.some(
      (tc) => (parse(tc) ? formatHex(parse(tc)!) : '').toUpperCase() === (parse(color) ? formatHex(parse(color)!) : '').toUpperCase()
    )
  }, [takenColors])

  const getRandomAvailableColor = useCallback(() => {
    const availableColors = COLOR_PRESETS.filter((preset) => !isColorTaken(preset))
    if (availableColors.length === 0) {
      return `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`
    }
    return availableColors[Math.floor(Math.random() * availableColors.length)]
  }, [isColorTaken])

  const getUnusedColor = useCallback(() => {
    const allTakenColors = players.map(p => p.color).filter(Boolean)
    const availableColors = COLOR_PRESETS.filter((preset) => 
      !allTakenColors.some(tc => (parse(tc) ? formatHex(parse(tc)!) : '').toUpperCase() === (parse(preset) ? formatHex(parse(preset)!) : '').toUpperCase())
    )
    if (availableColors.length === 0) {
      return `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`
    }
    return availableColors[Math.floor(Math.random() * availableColors.length)]
  }, [players])

  // Effects
  useEffect(() => {
    getCurrentUser().then(setUser).finally(() => setIsLoading(false))
  }, [])

  useEffect(() => {
    if (!gameId) return
    const check = async () => {
      const currentUser = await getCurrentUser()
      const token = await currentUser?.getIdToken()
      const data = await apiGet<{ host?: string; isBotMode?: boolean; didStart?: boolean; error?: string }>(`${BACKEND_URL}/check/${gameId}`, { headers: { Authorization: `Bearer ${token}` } })
      if (data?.host) useGameStore.getState().setHost(data.host)
      if (data?.isBotMode !== undefined) setBotMode(!!data.isBotMode)
      if (data?.didStart) navigateRef.current(`/game/${gameSlug}/${gameId}`)
      if (data?.error) {
        navigateRef.current('/')
        toast.error(data.error)
      }
    }
    check()
    connectToGame(gameId)
    return () => {
      // When navigating to the game page, keep the WebSocket alive so the game page
      // can reuse it without triggering a disconnect/reconnect cycle (which causes
      // all players to briefly appear offline on the host's screen).
      if (window.location.pathname.startsWith('/game/')) {
        return
      }
      disconnectFromGame()
    }
    // Intentionally omit `navigate` — unstable identity re-ran this effect and dropped the socket.
  }, [gameId, gameSlug])

  useEffect(() => {
    if (gameId && !players.length) {
      getPlayers(gameId)
    }
  }, [gameId, players.length])

  useEffect(() => {
    setSocketConnected(isSocketConnected())
    const handleConnected = () => setSocketConnected(true)
    const handleDisconnected = () => setSocketConnected(false)
    const handleError = () => setSocketConnected(false)

    window.addEventListener('websocketConnected', handleConnected)
    window.addEventListener('websocketPermanentError', handleDisconnected)
    window.addEventListener('websocketReconnectFailed', handleError)

    return () => {
      window.removeEventListener('websocketConnected', handleConnected)
      window.removeEventListener('websocketPermanentError', handleDisconnected)
      window.removeEventListener('websocketReconnectFailed', handleError)
    }
  }, [])

  useEffect(() => {
    setGameType(apiSlug)
    setGameId(gameId || '')
    if (!isBotMode) setMaxPlayers(4)
  }, [apiSlug, gameId, setGameType, setGameId, setMaxPlayers, isBotMode])

  // Auto-select color
  useEffect(() => {
    if (hasAutoSelectedColor.current || !user) return
    const currentColor = storeUser.userColor || localStorage.getItem('userColor') || '#ff0000'
    if (isColorTaken(currentColor) && takenColors.length > 0) {
      const newColor = getRandomAvailableColor()
      setUserColor(newColor)
      setStarterColor(newColor)
      localStorage.setItem('userColor', newColor)
      hasAutoSelectedColor.current = true
    }
  }, [takenColors, user, storeUser.userColor, isColorTaken, getRandomAvailableColor, setUserColor, setStarterColor])

  // Auto-fill/Correct name — skipped once the user intentionally edits
  useEffect(() => {
    if (hasValidatedName.current || userHasEditedName.current) return;
    const takenNames = players.map(p => p.name);
    const isAnonymous = !playerName || playerName === 'Anonymous';
    const isTaken = !hasJoined && takenNames.some(name => name.toLowerCase() === playerName.toLowerCase());

    if (players.length > 0 || isAnonymous) {
      if (isAnonymous || isTaken) {
        const randomName = getRandomName(takenNames)
        setPlayerName(randomName)
        setUserName(randomName)
        localStorage.setItem('preferredName', randomName)
      }
      if (players.length > 0) {
        hasValidatedName.current = true;
      }
    }
  }, [players, hasJoined, playerName, setUserName])

  // Handlers
  const handleJoin = useCallback(() => {
    unlockGameAudio()
    const trimmed = (playerName || '').trim()
    if (!trimmed) {
      const takenNames = players.map((p) => p.name)
      const randomName = getRandomName(takenNames)
      setPlayerName(randomName)
      setUserName(randomName)
      localStorage.setItem('preferredName', randomName)
    }
    setActionState('joining')
    joinGame()
    setTimeout(() => setActionState(null), 1000)
  }, [playerName, players, setUserName])

  const handleStart = useCallback(() => {
    unlockGameAudio()
    setActionState('starting')
    try { startGame(apiSlug) } catch { setActionState(null) }
  }, [apiSlug])

  const handleMaxPlayers = useCallback((v: string) => {
    const msg = message.Message.create({ gameInfo: game.GameInfo.create({ maxPlayers: Number(v), messageType: 'UPDATE_MAX_PLAYERS' }) })
    SocketSender(msg)
    setMaxPlayers(Number(v))
  }, [setMaxPlayers])

  const handleName = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value
    userHasEditedName.current = true  // user is in control — stop auto-fill
    setPlayerName(newName)
    setUserName(newName)
    localStorage.setItem('preferredName', newName)
  }, [setUserName])

  const handleRandomName = useCallback(() => {
    const takenNames = players.map(p => p.name);
    const randomName = getRandomName(takenNames)
    setPlayerName(randomName)
    setUserName(randomName)
    localStorage.setItem('preferredName', randomName)
  }, [setUserName, players])

  const handleColorChange = useCallback((color: string) => {
    setUserColor(color)
    setStarterColor(color);
    localStorage.setItem('userColor', color)
    if (hasJoined) {
        SendCustomization({ color })
        useGameStore.getState().setPlayers(
            useGameStore.getState().players.map(p => 
                p.uid === user?.uid ? { ...p, color } : p
            )
        )
    }
  }, [setUserColor, setStarterColor, hasJoined, user])

  const handleRandomColor = useCallback(() => {
    const randomColor = getRandomAvailableColor()
    setUserColor(randomColor)
    setStarterColor(randomColor)
    localStorage.setItem('userColor', randomColor)
    if (hasJoined) {
        SendCustomization({ color: randomColor })
        useGameStore.getState().setPlayers(
            useGameStore.getState().players.map(p => 
                p.uid === user?.uid ? { ...p, color: randomColor } : p
            )
        )
    }
  }, [getRandomAvailableColor, setUserColor, setStarterColor, hasJoined, user])

  const handleTokenChange = useCallback((token: string) => {
    setStarterToken(token)
    localStorage.setItem('token', token)
    if (hasJoined) {
        SendCustomization({ token })
        useGameStore.getState().setPlayers(
            useGameStore.getState().players.map(p => 
                p.uid === user?.uid ? { ...p, token } : p
            )
        )
    }
  }, [hasJoined, user, setStarterToken])

  const handleKickPlayer = useCallback((playerUid: string) => {
    kickPlayerFromLobby(playerUid)
  }, [])

  const handleLeaveLobby = useCallback(() => {
    leaveLobby()
  }, [])

  const botCount = useMemo(() => players.filter((p) => p.isBot).length, [players])
  const realPlayerCount = useMemo(() => players.filter((p) => !p.isBot).length, [players])
  const maxBotsAllowed = 3

  // Public/private: need at least 2 real players to start. Bot mode: need host + at least 1 bot.
  const canStartGame = useMemo(() => {
    if (isBotMode) return botCount >= 1
    return realPlayerCount >= 2 && players.length > 0
  }, [isBotMode, botCount, players.length, realPlayerCount])
  const startDisabledReason = useMemo(() => {
    if (!isHost) return 'Only the host can start'
    if (actionState === 'starting') return 'Starting...'
    if (isBotMode) return botCount < 1 ? 'Add at least one bot to start' : 'Start the game!'
    if (realPlayerCount < 2) return 'Need at least 2 non-bot (real) players to start'
    if (players.length < 1) return 'Need at least 1 real player'
    return 'Start the game!'
  }, [isHost, actionState, isBotMode, botCount, players.length, realPlayerCount])

  const handleAddBot = useCallback(() => {
    if (isBotMode && botCount >= maxBotsAllowed) return
    if (!isBotMode && players.length >= maxPlayers - 1) return // reserve 1 slot for a real player
    const botColor = getUnusedColor()
    if (Socket && gameId) {
      AddBot(Socket, gameId, botColor)
    }
  }, [getUnusedColor, gameId, players.length, maxPlayers, isBotMode, botCount])

  return {
    user,
    isLoading,
    actionState,
    host,
    playerName,
    socketConnected,
    startError,
    storeUser,
    maxPlayers,
    isBotMode,
    botCount,
    maxBotsAllowed,
    canStartGame,
    startDisabledReason,
    realPlayerCount,
    dice: dice || '', // Ensure string
    diceDefaultValue,
    gameId,
    gameSlug,
    players,
    takenColors,
    hasJoined,
    isHost,
    gameName,
    showDice,
    handleJoin,
    handleStart,
    handleMaxPlayers,
    handleName,
    handleRandomName,
    handleColorChange,
    handleRandomColor,
    handleKickPlayer,
    handleLeaveLobby,
    handleAddBot,
    handleTokenChange,
  }
}
