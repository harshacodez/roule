import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import useGameStore from '@/stores/gameStore'
import { useChatSettingsStore } from '@/stores/chatSettingsStore'
import { useUserStore } from '@/stores/userStore'
import { Settings, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function ChatSettingsPopover() {
  const [open, setOpen] = useState(false)
  const mutedUids = useChatSettingsStore((s) => s.mutedUids)
  const profanityEnabled = useChatSettingsStore((s) => s.profanityEnabled)
  const toggleMute = useChatSettingsStore((s) => s.toggleMute)
  const toggleProfanity = useChatSettingsStore((s) => s.toggleProfanity)
  const players = useGameStore((s) => s.players)
  const userId = useUserStore((s) => s.user?.id)
  const otherPlayers = players.filter((p) => p.uid && p.uid !== userId)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80"
          aria-label="Chat settings"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 rounded-xl border-border shadow-lg" align="end" side="bottom">
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Settings className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">Chat settings</p>
              <p className="text-xs text-muted-foreground truncate">Mute players & profanity filter</p>
            </div>
          </div>
        </div>
        <div className="px-3 pb-2">
          <label
            htmlFor="chat-profanity-filter"
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
              'hover:bg-muted/70 focus-within:bg-muted/50',
              profanityEnabled && 'bg-muted/30'
            )}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground">Profanity filter</p>
              <p className="text-xs text-muted-foreground">
                {profanityEnabled ? 'Bad words are hidden' : 'Showing all message text'}
              </p>
            </div>
            <Switch
              id="chat-profanity-filter"
              checked={profanityEnabled}
              onCheckedChange={toggleProfanity}
              onClick={(e) => e.stopPropagation()}
            />
          </label>
        </div>
        <Separator className="my-1" />
        <div className="px-2 pt-1 pb-2">
          <p className="text-xs font-medium text-muted-foreground px-2 mb-1.5">
            Mute players{mutedUids.length > 0 ? ` · ${mutedUids.length} muted` : ''}
          </p>
        </div>
        <ScrollArea className="max-h-[min(50vh,220px)]">
          <div className="px-2 pb-3 pt-1">
            {otherPlayers.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No other players in this game.</p>
            ) : (
              <ul className="space-y-0.5">
                {otherPlayers.map((player) => {
                  const isMuted = mutedUids.includes(player.uid)
                  const displayName = player.name || 'Anonymous'
                  return (
                    <li key={player.uid}>
                      <label
                        htmlFor={`mute-${player.uid}`}
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
                          'hover:bg-muted/70 focus-within:bg-muted/50',
                          isMuted && 'bg-muted/50'
                        )}
                      >
                        <div
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                            isMuted ? 'bg-muted-foreground/20 text-muted-foreground' : 'bg-primary/15 text-foreground'
                          )}
                        >
                          {(displayName.slice(0, 2) || '?').toUpperCase()}
                        </div>
                        <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                          {displayName}
                          {isMuted && (
                            <span className="ml-1.5 text-xs text-muted-foreground">(muted)</span>
                          )}
                        </span>
                        <Switch
                          id={`mute-${player.uid}`}
                          checked={isMuted}
                          onCheckedChange={() => toggleMute(player.uid)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
