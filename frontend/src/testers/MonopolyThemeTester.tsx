import BackBtn from '@/components/BackBtn'
import MonopolyBoard from '@/components/boards/MonopolyBoard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { monopolyThemeIds } from '@/components/boards/board-components/monopoly/themes'
import { hasThemeCards } from '@/data/monopolyThemes'
import useGameStore from '@/stores/gameStore'
import { useMonopolyStore } from '@/stores/monopolyStore'
import { useEffect, useRef, useState } from 'react'

const MOCK_PLAYERS = [
  { uid: 'tester-red', name: 'Red', color: 'red', isBot: false, token: 'poker' },
  { uid: 'tester-blue', name: 'Blue', color: 'blue', isBot: false, token: 'pawn' },
  { uid: 'tester-green', name: 'Green', color: 'green', isBot: false, token: 'checker' },
  { uid: 'tester-yellow', name: 'Yellow', color: 'yellow', isBot: false, token: 'location-pin' },
]

/** Default positions for tester: 0 = GO, 10 = Jail, 20 = Vacation, 30 = Go to jail (for visual variety). */
const MOCK_MONOPOLY_PLAYERS = [
  { playerId: 'tester-red', position: 0, owns: [] as number[], money: 1500 },
  { playerId: 'tester-blue', position: 10, owns: [] as number[], money: 1500, isJail: true },
  { playerId: 'tester-green', position: 20, owns: [] as number[], money: 1500 },
  { playerId: 'tester-yellow', position: 30, owns: [] as number[], money: 1500 },
]

export default function MonopolyThemeTester() {
  const [currentTheme, setCurrentTheme] = useState<string>('default')
  const [showTokens, setShowTokens] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const setTheme = useMonopolyStore((s) => s.setTheme)
  const setMonopolyPlayers = useMonopolyStore((s) => s.setMonopolyPlayers)
  const setJailAggregateArray = useMonopolyStore((s) => s.setJailAggregateArray)
  const setPlayers = useGameStore((s) => s.setPlayers)

  // Sync local theme to store so board and all children use it
  useEffect(() => {
    setTheme(currentTheme)
  }, [currentTheme, setTheme])

  // Optional: inject mock players so tokens and jail styling are visible
  useEffect(() => {
    if (showTokens) {
      setPlayers(MOCK_PLAYERS)
      setMonopolyPlayers(MOCK_MONOPOLY_PLAYERS)
      // One player "in jail" (at jail position with aggregate) for bar styling
      setJailAggregateArray([{ playerUid: 'tester-blue', aggregate: 1 }])
    } else {
      setPlayers([])
      setMonopolyPlayers([])
      setJailAggregateArray([])
    }
  }, [showTokens, setPlayers, setMonopolyPlayers, setJailAggregateArray])

  return (
    <div
      ref={containerRef}
      className="flex flex-col w-full min-h-screen bg-black"
    >
      <div className="w-full max-w-2xl px-4 pt-6 pb-4 flex-shrink-0">
        <BackBtn />
      </div>

      <Card className="mx-4 mb-6 max-w-2xl flex-shrink-0 border-slate-700 bg-slate-900/80">
        <CardHeader className="pb-2">
          <CardTitle className="text-slate-100">Monopoly theme viewer</CardTitle>
          <p className="text-sm text-slate-400">
            Switch themes and toggle sample tokens to test the board and jail styling.
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-6">
          <div className="flex flex-col gap-2">
            <Label className="text-slate-300">Theme</Label>
            <Select
              value={currentTheme}
              onValueChange={(v) => setCurrentTheme(v)}
            >
              <SelectTrigger className="w-[180px] bg-slate-800 border-slate-600 text-slate-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {monopolyThemeIds.map((id) => (
                  <SelectItem key={id} value={id}>
                    <span className="capitalize">{id}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-slate-300">Tokens</Label>
            <Button
              variant={showTokens ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowTokens((v) => !v)}
              className="w-[180px]"
            >
              {showTokens ? 'Hide tokens' : 'Show sample tokens'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex-1 w-full flex flex-col items-center justify-center px-2 pb-8 gap-6" style={{ minHeight: '95vh' }}>
        {!hasThemeCards(currentTheme) && (
          <div className="w-full max-w-2xl mx-auto px-4 py-3 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-200 text-center text-lg font-medium">
            Make the theme please
          </div>
        )}
        <div className="w-full flex-1 flex items-center justify-center min-h-0 max-h-[95vh]" style={{ height: '95vh' }}>
          <MonopolyBoard theme={currentTheme} hideCenterControls />
        </div>
      </div>
    </div>
  )
}
