import { AlertCircle, CheckCheck, Copy, Hash, Link2, Users, Share2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import RedditIcon from '@/assets/Reddit'
import TwitterIcon from '@/assets/Twitter'
import WhatsappIcon from '@/assets/Whatsapp'

interface InviteSectionProps {
  gameId: string | undefined
  gameSlug: string | undefined
  className?: string
  compact?: boolean
  /** In settings area: compact, prominent but not large */
  inSettings?: boolean
  /** When true, show alert that 2 real players are needed to start (public/private games) */
  needTwoPlayersAlert?: boolean
}

export default function InviteSection({ gameId, gameSlug, className, compact, inSettings, needTwoPlayersAlert }: InviteSectionProps) {
  const [copied, setCopied] = useState<'link' | 'code' | null>(null)
  const inviteUrl = `${location.origin}/room/${gameId}`
  const [shareOpen, setShareOpen] = useState(false)

  const prettyGameName =
    gameSlug?.toLowerCase().includes('tycoon') || gameSlug?.toLowerCase().includes('monopoly')
      ? 'Tycoon'
      : gameSlug?.toLowerCase().includes('ludo')
        ? 'Ludo'
        : gameSlug?.toLowerCase().includes('crazy-8s') || gameSlug?.toLowerCase().includes('uno')
          ? 'Crazy 8s'
          : 'roule.io'

  const shareText = `Join my ${prettyGameName} lobby on roule.io and try to beat me before I run the table.\n\nLobby link: ${inviteUrl}\nGame code: ${gameId}\n\nNo downloads, just click and play.`

  const copy = useCallback(async (type: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(type === 'link' ? inviteUrl : gameId || '')
      setCopied(type)
      toast.success(`${type === 'link' ? 'Invite link' : 'Game code'} copied!`)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }, [inviteUrl, gameId])

  const copyShareText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      toast.success('Share message copied. Paste it into any chat.')
    } catch {
      toast.error('Failed to copy share message')
    }
  }, [shareText])

  const openShareWindow = (url: string) => {
    try {
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch {
      // ignore
    }
  }

  const handleSystemShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Play ${prettyGameName} with me on roule.io`,
          text: shareText,
          url: inviteUrl,
        })
        setShareOpen(false)
        return
      } catch {
        // fall through to copy/links
      }
    }
    await copyShareText()
  }

  const CopyBtn = ({ type }: { type: 'link' | 'code' }) => {
    const isLink = type === 'link'
    const isCopied = copied === type
    const isSettings = inSettings ?? false

    if (compact || isSettings) {
      return (
        <button
          onClick={() => copy(type)}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-all duration-300 active:scale-95 border shadow-sm relative overflow-hidden",
            isSettings
              ? "px-3 py-2 rounded-md border-primary/25 bg-primary/5 hover:bg-primary/10 text-foreground hover:text-primary"
              : "px-3 py-2.5 rounded-lg border shadow-sm",
            isCopied 
              ? "bg-green-500/10 text-green-600 border-green-500/20" 
              : !isSettings && "bg-background hover:bg-muted/30 border-primary/20 hover:border-primary/40 text-foreground/80 hover:text-primary hover:shadow-primary/5"
          )}
        >
          {isCopied ? (
            <CheckCheck className="w-3.5 h-3.5" />
          ) : isLink ? (
            <Link2 className="w-3.5 h-3.5 text-primary/70" />
          ) : (
            <Hash className="w-3.5 h-3.5 text-primary/70" />
          )}
          <span>{isCopied ? 'Copied!' : isLink ? 'Copy Link' : 'Copy Code'}</span>
          {!isCopied && !isSettings && <div className="absolute inset-0 bg-primary/0 hover:bg-primary/[0.02] transition-colors" />}
        </button>
      )
    }

    return (
      <button
        onClick={() => copy(type)}
        className={cn(
          'group flex items-center gap-3 p-3 lg:p-4 rounded-xl border transition-all duration-300 active:scale-[0.99] text-left relative overflow-hidden',
          'bg-card border-amber-500/20 hover:border-amber-500/50 hover:bg-amber-500/5 shadow-sm hover:shadow-md',
          'focus-visible:ring-2 focus-visible:ring-amber-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background'
        )}
      >
        <div
          className={cn(
            'p-2.5 rounded-lg transition-colors shrink-0',
            isCopied
              ? 'bg-green-500/20 text-green-600 dark:bg-green-400/20 dark:text-green-400'
              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 group-hover:bg-amber-500/25'
          )}
        >
          {isCopied ? (
            <CheckCheck className="w-5 h-5" />
          ) : isLink ? (
            <Link2 className="w-5 h-5" />
          ) : (
            <Hash className="w-5 h-5" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className={cn(
            'font-bold text-sm',
            isCopied ? 'text-green-600 dark:text-green-400' : 'text-foreground'
          )}>
            {isCopied ? 'Copied!' : isLink ? 'Copy Link' : 'Copy Code'}
          </div>
          <div
            className={cn(
              'text-xs truncate',
              isLink ? 'max-w-[180px] text-muted-foreground' : 'font-mono tracking-wider text-muted-foreground'
            )}
          >
            {isLink ? inviteUrl : gameId}
          </div>
        </div>
        <div className={cn(
          'p-2 rounded-lg shrink-0 transition-opacity',
          isCopied ? 'opacity-0' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 group-hover:bg-amber-500/25'
        )}>
          <Copy className="w-5 h-5" />
        </div>
      </button>
    )
  }

  if (inSettings) {
    return (
      <div className={cn("space-y-2", className)}>
        {needTwoPlayersAlert && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-amber-700 dark:text-amber-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p className="text-xs font-medium">Need at least 2 non-bot (real) players to start — share the link or code below.</p>
          </div>
        )}
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Invite friends
        </p>
        <div className="grid grid-cols-2 gap-2">
          <CopyBtn type="link" />
          <CopyBtn type="code" />
        </div>
        <Button
          type="button"
          variant="default"
          size="lg"
          className="w-full mt-2 gap-2 text-sm font-semibold"
          onClick={() => setShareOpen(true)}
        >
          <Share2 className="w-4 h-4" />
          Share room
        </Button>

        <Dialog open={shareOpen} onOpenChange={setShareOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Share your lobby</DialogTitle>
              <DialogDescription>
                Send an instant invite to friends on your favorite platforms.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <Button
                type="button"
                className="w-full justify-center gap-2"
                onClick={handleSystemShare}
              >
                <Share2 className="w-4 h-4" />
                Share using device menu
              </Button>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-2"
                  onClick={() =>
                    openShareWindow(
                      `https://wa.me/?text=${encodeURIComponent(shareText)}`
                    )
                  }
                >
                  <WhatsappIcon className="w-4 h-4 text-green-500" />
                  WhatsApp
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-2"
                  onClick={() =>
                    openShareWindow(
                      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`
                    )
                  }
                >
                  <TwitterIcon className="w-4 h-4 text-sky-400" />
                  X (Twitter)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-2"
                  onClick={() =>
                    openShareWindow(
                      `https://www.reddit.com/submit?title=${encodeURIComponent(
                        `Play ${prettyGameName} with me on roule.io`
                      )}&url=${encodeURIComponent(inviteUrl)}`
                    )
                  }
                >
                  <RedditIcon className="w-4 h-4 text-orange-500" />
                  Reddit
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <div className={cn("space-y-3", className)}>
      {needTwoPlayersAlert && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-700 dark:text-amber-300">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium">Invite a friend with the link or code below. 2+ non-bot (real) players required to start.</p>
        </div>
      )}
      <div className={cn("grid gap-3", compact ? "grid-cols-2 gap-2" : "grid-cols-1 sm:grid-cols-2")}>
        <CopyBtn type="link" />
        <CopyBtn type="code" />
      </div>
      <div className="pt-1">
        <Button
          type="button"
          variant="default"
          size="lg"
          className="w-full sm:w-auto sm:px-4 sm:py-2.5 h-10 gap-2 text-sm font-semibold"
          onClick={() => setShareOpen(true)}
        >
          <Share2 className="w-5 h-5" />
          Share room
        </Button>
      </div>

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Share your lobby</DialogTitle>
            <DialogDescription>
              Send an invite message that makes friends want to join immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Button
              type="button"
              className="w-full justify-center gap-3 py-3 text-sm font-semibold"
              onClick={handleSystemShare}
            >
              <Share2 className="w-5 h-5" />
              Share using device menu
            </Button>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2"
                onClick={() =>
                  openShareWindow(
                    `https://wa.me/?text=${encodeURIComponent(shareText)}`
                  )
                }
              >
                <WhatsappIcon className="w-5 h-5 text-green-500" />
                WhatsApp
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2"
                onClick={() =>
                  openShareWindow(
                    `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`
                  )
                }
              >
                <TwitterIcon className="w-5 h-5 text-sky-400" />
                X (Twitter)
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2"
                onClick={() =>
                  openShareWindow(
                      `https://www.reddit.com/submit?title=${encodeURIComponent(
                      `Play ${prettyGameName} with me on roule.io`
                    )}&url=${encodeURIComponent(inviteUrl)}`
                  )
                }
              >
                <RedditIcon className="w-5 h-5 text-orange-500" />
                Reddit
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
