import { Badge } from '@/components/ui/badge'
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Settings2 } from 'lucide-react'
import MonopolyComponents from './monopolyComponents'
import { cn } from '@/lib/utils'

interface GameSettingsProps {
  isHost: boolean
  maxPlayers: number
  handleMaxPlayers: (value: string) => void
  gameSlug: string | undefined
  gameName: string
  isBotMode?: boolean
}

export default function GameSettings({
  isHost,
  maxPlayers,
  handleMaxPlayers,
  gameSlug,
  gameName,
  isBotMode = false,
}: GameSettingsProps) {
  const lowerSlug = gameSlug?.toLowerCase() ?? ''
  const isMonopoly = lowerSlug === 'monopoly' || lowerSlug === 'tycoon'

  const HostSettings = () => (
    <div className="space-y-4">
      {!isBotMode && (
        <div>
          <Label htmlFor="max" className="text-xs font-medium text-muted-foreground">
            Max Players
          </Label>
          <Select value={maxPlayers.toString()} onValueChange={handleMaxPlayers}>
            <SelectTrigger id="max" className="w-full h-9 mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[4, 5, 6, 7, 8].map((n) => (
                <SelectItem key={n} value={n.toString()}>
                  {n} players
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {isMonopoly && <MonopolyComponents />}
    </div>
  )

  return (
    <>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Settings2 className={cn('w-4 h-4', isHost && 'text-yellow-600')} />
          {isHost ? 'Host' : 'Game'} Settings
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isHost ? (
          <HostSettings />
        ) : (
          <div className="space-y-3">
            {!isBotMode && (
              <>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-muted-foreground">Max Players</span>
                  <Badge variant="outline">{maxPlayers}</Badge>
                </div>
                <Separator />
              </>
            )}
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Game Type</span>
              <Badge variant="outline">{gameName}</Badge>
            </div>
            <Separator />
            <p className="text-xs text-muted-foreground">Only the host can change game settings</p>
          </div>
        )}
      </CardContent>
    </>
  )
}
