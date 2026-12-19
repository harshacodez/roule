import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'

import { Gamepad2, Loader2, Users, Bot, Settings2, ChevronDown, ChevronUp, Share2 } from 'lucide-react'
import { useState, useMemo, useCallback } from 'react'
import { cn } from '@/lib/utils'

import InviteSection from './startComponents/InviteSection'
import PlayersList from './startComponents/PlayersList'
import PlayerCustomization from './startComponents/PlayerCustomization'
import GameSettings from './startComponents/GameSettings'
import LobbyActions from './startComponents/LobbyActions'
import ErrorDisplay from './startComponents/ErrorDisplay'
import HostBadge from './startComponents/HostBadge'
import { useLobbyLogic } from './startComponents/useLobbyLogic'
import Customization from './startComponents/Customization'
import RedditIcon from '@/assets/Reddit'
import TwitterIcon from '@/assets/Twitter'
import WhatsappIcon from '@/assets/Whatsapp'

// ─── Shared panel shell ──────────────────────────────────────────────────────
function Panel({ children, className, accent }: { children: React.ReactNode; className?: string; accent?: string }) {
  return (
    <div className={cn(
      "rounded-2xl border border-white/8 bg-black/40 backdrop-blur-sm overflow-hidden shadow-lg",
      accent, className
    )}>
      {children}
    </div>
  )
}


export default function StartScreen() {
  const {
    user, isLoading, actionState, host, playerName, socketConnected,
    startError, storeUser, maxPlayers, gameId, gameSlug, players,
    takenColors, hasJoined, isHost, gameName, showDice, isBotMode,
    botCount, maxBotsAllowed, canStartGame, startDisabledReason, realPlayerCount,
    handleJoin, handleStart, handleMaxPlayers, handleName, handleRandomName,
    handleColorChange, handleRandomColor, handleKickPlayer, handleLeaveLobby,
    handleAddBot, handleTokenChange,
  } = useLobbyLogic()

  const [isPlayersOpen, setIsPlayersOpen] = useState(false)
  const [mobileShareOpen, setMobileShareOpen] = useState(false)
  const togglePlayersOpen = useCallback(() => setIsPlayersOpen((prev) => !prev), [])
  const openMobileShare = useCallback(() => setMobileShareOpen(true), [])

  const lowerSlug = gameSlug?.toLowerCase() ?? ''
  const isLudo = lowerSlug.includes('ludo')
  const isMonopoly = lowerSlug.includes('tycoon') || lowerSlug.includes('monopoly')
  const isUno = lowerSlug.includes('crazy-8s') || lowerSlug.includes('uno')

  const prettyGameName = useMemo(() => {
    if (isMonopoly) return 'Tycoon'
    if (isLudo) return 'Ludo'
    if (isUno) return 'Crazy 8s'
    return 'roule.io'
  }, [isMonopoly, isLudo, isUno])

  const inviteUrl = useMemo(
    () => (gameId ? `${location.origin}/room/${gameId}` : ''),
    [gameId]
  )

  const shareText = useMemo(
    () =>
      `Join my ${prettyGameName} lobby on roule.io and try to beat me before I run the table.\n\nLobby link: ${inviteUrl}\nGame code: ${gameId}\n\nNo downloads, just click and play.`,
    [prettyGameName, inviteUrl, gameId]
  )

  const copyShareText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      const { toast } = await import('sonner')
      toast.success('Share message copied. Paste it into any chat.')
    } catch {
      const { toast } = await import('sonner')
      toast.error('Failed to copy share message')
    }
  }, [shareText])

  const handleCopyInviteLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl || '')
      const { toast } = await import('sonner')
      toast.success('Room link copied!')
    } catch {
      const { toast } = await import('sonner')
      toast.error('Failed to copy link')
    }
  }, [inviteUrl])

  const openShareWindow = useCallback((url: string) => {
    try {
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch {
      // ignore
    }
  }, [])

  const handleSystemShare = useCallback(async () => {
    if (navigator.share && inviteUrl) {
      try {
        await navigator.share({
          title: `Play ${prettyGameName} with me on roule.io`,
          text: shareText,
          url: inviteUrl,
        })
        setMobileShareOpen(false)
        return
      } catch {
        // fall through
      }
    }
    await copyShareText()
  }, [inviteUrl, prettyGameName, shareText, copyShareText])

  const shareToWhatsapp = useCallback(() => {
    openShareWindow(`https://wa.me/?text=${encodeURIComponent(shareText)}`)
  }, [openShareWindow, shareText])

  const shareToTwitter = useCallback(() => {
    openShareWindow(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`)
  }, [openShareWindow, shareText])

  const shareToReddit = useCallback(() => {
    openShareWindow(
      `https://www.reddit.com/submit?title=${encodeURIComponent(
        `Play ${prettyGameName} with me on roule.io`
      )}&url=${encodeURIComponent(inviteUrl)}`
    )
  }, [openShareWindow, prettyGameName, inviteUrl])

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  )

  // The theme/deck card rendered inline inside the picker grid.
  // Shown to the host in both multiplayer and bot mode (user is always host in bot mode).
  const themeCard = isHost && (isLudo || isMonopoly || isUno)
    ? <Customization gameSlug={gameSlug} isHost={isHost} />
    : undefined

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-muted/10 to-muted-foreground/5">

      {/* ═══════════════════════ MOBILE ═══════════════════════════ */}
      <div className="lg:hidden flex flex-col min-h-screen">

        {/* Sticky top bar */}
        <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-primary" />
            <span className="font-bold text-sm">{gameName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              <Users className="w-3 h-3 mr-1" />{players.length}/{maxPlayers}
            </Badge>
            <HostBadge isHost={isHost} />
          </div>
        </div>

        {/* Scrollable content — pb accounts for fixed bottom bar */}
        <div className="flex-1 overflow-y-auto px-3 pt-3 pb-64 space-y-3">

          {/* ① Players list (Moved to top) */}
          <Panel>
            <div className="border-b border-white/6 px-4 py-3">
              <button
                type="button"
                className="flex w-full cursor-pointer items-center justify-between rounded-lg transition-colors hover:bg-white/5"
                onClick={togglePlayersOpen}
              >
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary/60">Lobby</p>
                  <div className="mt-0.5 flex items-center gap-2 text-sm font-bold leading-tight text-foreground">
                    Players
                    <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                      {players.length}/{maxPlayers}
                    </Badge>
                  </div>
                </div>
                <div className="rounded-full bg-white/5 p-1 text-muted-foreground transition-transform">
                  {isPlayersOpen ? <ChevronUp className="h-5 w-5 text-primary" /> : <ChevronDown className="h-5 w-5 text-primary" />}
                </div>
              </button>
            </div>

            <div
              className={cn(
                'overflow-hidden transition-all duration-300 ease-in-out',
                isPlayersOpen ? 'max-h-[70vh] opacity-100' : 'max-h-0 opacity-0',
              )}
            >
              <div className="max-h-[50vh] overflow-y-auto px-4 pb-4 pt-3">
                <PlayersList
                  players={players}
                  host={host || ''}
                  user={user}
                  isHost={isHost}
                  handleKickPlayer={handleKickPlayer}
                  maxH="none"
                  gameSlug={gameSlug}
                  isBotMode={isBotMode}
                />
              </div>
            </div>

            {isHost && (
              <div className="border-t border-white/6 px-4 pb-4 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full gap-2 border-primary/40 font-semibold text-primary hover:bg-primary/10 disabled:opacity-40"
                  onClick={handleAddBot}
                  disabled={isBotMode ? botCount >= maxBotsAllowed : players.length >= maxPlayers - 1}
                  title={
                    isBotMode
                      ? botCount >= maxBotsAllowed
                        ? 'Maximum bots for this mode'
                        : `Add AI bot (${botCount}/${maxBotsAllowed})`
                      : players.length >= maxPlayers - 1
                        ? 'Max bots reached — 1 slot reserved for real players'
                        : 'Add AI bot'
                  }
                >
                  <span>
                    Add bot
                    {isBotMode && botCount < maxBotsAllowed && (
                      <span className="text-muted-foreground font-normal"> ({botCount}/{maxBotsAllowed})</span>
                    )}
                  </span>
                  <Bot className="h-5 w-5 shrink-0" />
                </Button>
              </div>
            )}
          </Panel>

          {/* ② Customize — theme + player setup in one panel */}
          <Panel>
            <div className="p-4 pt-3">
              <PlayerCustomization
                gameSlug={gameSlug}
                userColor={storeUser.userColor}
                playerName={playerName}
                takenColors={takenColors}
                showDice={showDice && !isBotMode}
                handleColorChange={handleColorChange}
                handleRandomColor={handleRandomColor}
                handleName={handleName}
                handleRandomName={handleRandomName}
                handleTokenChange={handleTokenChange}
                extraCards={themeCard}
                nameDisabled={hasJoined}
              />
            </div>
          </Panel>



          {/* ④ Host / Game settings (Mobile) */}
          {isHost && (
            <Panel accent="border-yellow-500/20 bg-yellow-500/[0.04]">
              <div className="px-4 py-3 flex items-center gap-2 border-b border-yellow-500/10">
                <Settings2 className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-bold">{isBotMode ? 'Game Settings' : 'Host Settings'}</span>
              </div>
              <div className="p-4">
                <GameSettings
                  isHost={isHost}
                  maxPlayers={maxPlayers}
                  handleMaxPlayers={handleMaxPlayers}
                  gameSlug={gameSlug}
                  gameName={gameName}
                  isBotMode={isBotMode}
                />
              </div>
            </Panel>
          )}

          {/* Need 2 Players warning specifically for mobile */}
          {!isBotMode && realPlayerCount < 2 && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-amber-700 dark:text-amber-300">
              <Users className="w-4 h-4 shrink-0 opacity-80" />
              <p className="text-xs font-medium leading-tight">Need at least 2 non-bot (real) players to start. Invite a friend!</p>
            </div>
          )}

          <ErrorDisplay error={startError} />
        </div>

        {/* ══ Fixed bottom action bar — Join / Start only ══ */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/98 backdrop-blur-md border-t border-border shadow-[0_-8px_30px_rgba(0,0,0,0.4)]">
          <div
            className={cn(
              'px-3 py-3 flex items-center gap-3',
              isBotMode && 'justify-end',
            )}
          >
            {/* Share on the left */}
            {!isBotMode && (
              <div className="shrink-0">
                <Button
                  variant="outline"
                  size="lg"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-pink-500/60 bg-pink-500/10 p-0 hover:border-pink-500 hover:bg-pink-500/20"
                  onClick={openMobileShare}
                  disabled={!gameId}
                  title="Share lobby"
                >
                  <Share2 className="h-4 w-4 text-pink-400" />
                </Button>
              </div>
            )}

            {/* Copy link + join / start on the right (join/start keeps flex-1); bot mode: actions hug the right */}
            <div
              className={cn(
                'flex min-w-0 items-stretch gap-3',
                isBotMode ? 'flex-none justify-end' : 'flex-1',
              )}
            >
              {!isBotMode && (
                <div className="flex shrink-0 items-center">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 rounded-xl border-primary/25 bg-background px-4 text-primary shadow-sm transition-all hover:border-primary/50 group"
                    onClick={handleCopyInviteLink}
                    title="Copy Room Link"
                    disabled={!gameId}
                  >
                    <span className="text-xs font-black uppercase tracking-wider text-foreground">Copy Link</span>
                  </Button>
                </div>
              )}
              <div className={cn('min-w-0', !isBotMode && 'flex-1', isBotMode && 'flex justify-end')}>
                <LobbyActions
                  hasJoined={hasJoined}
                  isHost={isHost}
                  socketConnected={socketConnected}
                  actionState={actionState}
                  playersLength={players.length}
                  canStartGame={canStartGame}
                  startDisabledReason={startDisabledReason}
                  handleJoin={handleJoin}
                  handleStart={handleStart}
                  handleLeaveLobby={handleLeaveLobby}
                  lg
                  alignEnd={isBotMode}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile share dialog (same behavior as desktop share) */}
        <Dialog open={mobileShareOpen} onOpenChange={setMobileShareOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Share your lobby</DialogTitle>
              <DialogDescription>
                Send an invite that drops friends straight into your room.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <Button
                type="button"
                className="w-full justify-center gap-3 py-3 text-sm font-semibold"
                onClick={handleSystemShare}
                disabled={!gameId}
              >
                <Share2 className="w-5 h-5" />
                Share using device menu
              </Button>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-2"
                  onClick={shareToWhatsapp}
                  disabled={!gameId}
                >
                  <WhatsappIcon className="w-5 h-5 text-green-500" />
                  WhatsApp
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-2"
                  onClick={shareToTwitter}
                  disabled={!gameId}
                >
                  <TwitterIcon className="w-5 h-5 text-sky-400" />
                  X (Twitter)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-2"
                  onClick={shareToReddit}
                  disabled={!gameId}
                >
                  <RedditIcon className="w-5 h-5 text-orange-500" />
                  Reddit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-2"
                  onClick={copyShareText}
                  disabled={!gameId}
                >
                  Copy message
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* ═══════════════════════ DESKTOP — fixed viewport so sidebar actions always visible ══════════════════════════ */}
      <div className="hidden lg:flex h-screen overflow-hidden">

        {/* Left sidebar — players; fixed height so Add Bot + Invite always in view */}
        <aside className="w-72 xl:w-80 h-full border-r border-border bg-muted/20 flex flex-col shrink-0 overflow-hidden">
          <div className="p-4 border-b border-border shrink-0">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold flex items-center gap-2 text-sm">
                <Users className="w-4 h-4 text-primary" />Players
              </h2>
              <Badge variant="secondary" className="text-xs">{players.length}/{maxPlayers}</Badge>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: maxPlayers }).map((_, i) => (
                <div key={i} className={cn('h-1.5 flex-1 rounded-full transition-all duration-300', i < players.length ? 'bg-primary' : 'bg-border')} />
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-4 pb-0">
            <PlayersList
              players={players}
              host={host || ''}
              user={user}
              isHost={isHost}
              handleKickPlayer={handleKickPlayer}
              maxH="none"
              gameSlug={gameSlug}
              isBotMode={isBotMode}
            />
          </div>

          {/* Player area footer: Add Bot only */}
          <div className="p-4 border-t border-border bg-background/50 backdrop-blur-sm shrink-0 space-y-2">
            {isHost && isBotMode && (
              <Button
                onClick={handleAddBot}
                className="w-full gap-2"
                variant="outline"
                disabled={botCount >= maxBotsAllowed}
                title={botCount >= maxBotsAllowed ? 'Maximum 3 bots' : 'Add a bot opponent'}
              >
                <Bot className="w-4 h-4 text-primary" />Add Bot {botCount < maxBotsAllowed && `(${botCount}/${maxBotsAllowed})`}
              </Button>
            )}
            {isHost && !isBotMode && (
              <Button
                onClick={handleAddBot}
                className="w-full gap-2"
                variant="outline"
                disabled={players.length >= maxPlayers - 1}
                title={players.length >= maxPlayers - 1 ? 'Max bots reached — 1 slot reserved for real players' : undefined}
              >
                <Bot className="w-4 h-4 text-primary" />Add Bot
              </Button>
            )}
          </div>
        </aside>

        {/* Main — scrolls independently so Monopoly/long content doesn't push sidebar off screen */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">

          {/* Header */}
          <header className="shrink-0 px-8 py-4 border-b border-border bg-background flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <Gamepad2 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-bold">{gameName}</h1>
                  <Badge>Lobby</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{isBotMode ? 'You vs bots — start when ready' : 'Waiting for real (non-bot) players to join...'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <HostBadge isHost={isHost} />
              <LobbyActions
                hasJoined={hasJoined}
                isHost={isHost}
                socketConnected={socketConnected}
                actionState={actionState}
                playersLength={players.length}
                canStartGame={canStartGame}
                startDisabledReason={startDisabledReason}
                handleJoin={handleJoin}
                handleStart={handleStart}
                handleLeaveLobby={handleLeaveLobby}
              />
            </div>
          </header>

          {/* Scrollable body — only this area scrolls */}
          <div className="flex-1 min-h-0 overflow-y-auto p-8">
            <div className="max-w-3xl space-y-5">

              {/* ① Invite — above Your Setup, large buttons (desktop); hidden in bot mode */}
              {!isBotMode && (
                <Panel>
                  <div className="p-5 pt-4">
                    <InviteSection
                      gameId={gameId}
                      gameSlug={gameSlug}
                      needTwoPlayersAlert={realPlayerCount < 2}
                    />
                  </div>
                </Panel>
              )}

              {/* ② Customize — name + all picker cards in one unified panel (no extra header text) */}
              <Panel>
                <div className="p-5 pt-4">
                  <PlayerCustomization
                    gameSlug={gameSlug}
                    userColor={storeUser.userColor}
                    playerName={playerName}
                    takenColors={takenColors}
                    showDice={showDice && !isBotMode}
                    handleColorChange={handleColorChange}
                    handleRandomColor={handleRandomColor}
                    handleName={handleName}
                    handleRandomName={handleRandomName}
                    handleTokenChange={handleTokenChange}
                    extraCards={themeCard}
                    nameDisabled={hasJoined}
                  />
                </div>
              </Panel>

              {/* ③ Host / Game settings — no invite here; it's above Your Setup */}
              {isHost ? (
                <Panel accent="border-yellow-500/20 bg-yellow-500/[0.04]">
                  <div className="px-5 py-4 flex items-center gap-2 border-b border-yellow-500/10">
                    <Settings2 className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-bold">{isBotMode ? 'Game Settings' : 'Host Settings'}</span>
                  </div>
                  <div className="p-5">
                    <GameSettings
                      isHost={isHost}
                      maxPlayers={maxPlayers}
                      handleMaxPlayers={handleMaxPlayers}
                      gameSlug={gameSlug}
                      gameName={gameName}
                      isBotMode={isBotMode}
                    />
                  </div>
                </Panel>
              ) : (
                <Card>
                  <GameSettings
                    isHost={isHost}
                    maxPlayers={maxPlayers}
                    handleMaxPlayers={handleMaxPlayers}
                    gameSlug={gameSlug}
                    gameName={gameName}
                    isBotMode={isBotMode}
                  />
                </Card>
              )}

              <ErrorDisplay error={startError} />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
