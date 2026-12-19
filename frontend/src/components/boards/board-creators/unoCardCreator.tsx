import BackBtn from '@/components/BackBtn'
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
import { useIsMobile } from '@/hooks/useIsMobile'
import { useState } from 'react'
import CustomDragLayer from '../board-components/uno/CustomDragLayer'
import DragBackdrop from '../board-components/uno/DragBackdrop'
import ReverseCard from '../board-components/uno/reverseCard'
import type { UnoCardProps } from '../board-components/uno/unoCard'
import UnoCard from '../board-components/uno/unoCard'
import UnoHand from '../board-components/uno/unoHand'
import type { BackgroundPattern, ThemeName } from '../board-components/uno/themes/front'
import { availableThemes } from '../board-components/uno/themes/front'
import CardConverter from '../boardhelpers/cardId'
import { uniqueUnoGen } from '../boardhelpers/unoGen'

/**
 * Minimal deck for screen recording: 12 cards covering all card types.
 * Format: color + number + variant (e.g. r01 = red 0, r101 = red reverse, s111 = wild, s131 = +4).
 */
const DECK_PREVIEW_IDS: string[] = [
  'r01',   // Red 0
  'r11',   // Red 1
  'b21',   // Blue 2
  'g31',   // Green 3
  'y51',   // Yellow 5
  'r91',   // Red 9
  'r101',  // Red Reverse (10)
  'b121',  // Blue +2 (12)
  's111',  // Wild (11)
  's131',  // +4 (13)
  'g141',  // Green Skip (14)
  'y71',   // Yellow 7
]

const DECK_PREVIEW: UnoCardProps[] = DECK_PREVIEW_IDS.map((id) => ({
  ...CardConverter(id),
  id,
}))

/** 3-card showcase: normal (red), color change / wild (black), +4 (black) – +4 last */
const SHOWCASE_3_CARDS: UnoCardProps[] = [
  { ...CardConverter('r11'), id: 'showcase-normal' },   // Red 1
  { ...CardConverter('s111'), id: 'showcase-wild' },     // Wild / color change
  { ...CardConverter('s131'), id: 'showcase-plus4' },    // +4 (black) – last
]

const SHOWCASE_CARD_WIDTH = 140

const PATTERN_OPTIONS: { value: BackgroundPattern; label: string }[] = [
  { value: 'wavy', label: 'Wavy' },
  { value: 'checkerboard', label: 'Checkerboard' },
  { value: 'dots', label: 'Dots' },
  { value: 'stripes', label: 'Stripes' },
  { value: 'sunburst', label: 'Sunburst' },
  { value: 'halftone', label: 'Halftone' },
  { value: 'crosshatch', label: 'Crosshatch' },
  { value: 'bubbles', label: 'Bubbles' },
  { value: 'plain', label: 'Plain' },
]

/** Pool of card IDs for "add random" – one of each unique type (deduped) */
function getAddPool(): UnoCardProps[] {
  const ids = uniqueUnoGen()
  const seen = new Set<string>()
  const out: UnoCardProps[] = []
  for (const id of ids) {
    const card = CardConverter(id)
    const key = `${card.color}-${card.number}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ ...card, id })
  }
  return out
}
const ADD_POOL = getAddPool()

function shuffleDeck(deck: UnoCardProps[]): UnoCardProps[] {
  const next = [...deck]
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

export default function UnoCardCreator() {
  const [deck, setDeck] = useState<UnoCardProps[]>(() =>
    DECK_PREVIEW.map((c, i) => ({ ...c, id: c.id ?? `preview-${i}` }))
  )
  const [selectedCard, setSelectedCard] = useState<UnoCardProps | null>(null)
  const [currentTheme, setCurrentTheme] = useState<ThemeName>('classic')
  const [cardPattern, setCardPattern] = useState<BackgroundPattern>('wavy')
  const [showBacks, setShowBacks] = useState(false)
  const isMobile = useIsMobile()

  const handleShuffle = () => setDeck(shuffleDeck(deck))
  const handleAddRandom = () => {
    const card = ADD_POOL[Math.floor(Math.random() * ADD_POOL.length)]
    setDeck((prev) => [...prev, { ...card, id: `${card.id}-${Date.now()}` }])
  }
  const handleRemoveRandom = () => {
    if (deck.length <= 1) return
    const i = Math.floor(Math.random() * deck.length)
    setDeck((prev) => prev.filter((_, j) => j !== i))
  }
  const handleReset = () =>
    setDeck(DECK_PREVIEW.map((c, i) => ({ ...c, id: c.id ?? `preview-${i}` })))

  const content = (
    <div
      className="flex w-full flex-col items-center justify-center gap-16 py-20 min-h-screen bg-[#25262a]"
      style={{ minHeight: '1280px' }}
    >
      <div className="w-full max-w-2xl px-4">
        <BackBtn />
      </div>

      {/* Controls: theme switcher for recording previews */}
      <Card className="w-full max-w-2xl shadow-sm border-slate-200 mx-4">
        <CardHeader className="pb-4">
          <CardTitle>Deck preview</CardTitle>
          <p className="text-sm text-muted-foreground">
            Starts with 12 cards (one per type). Shuffle, add/remove cards, switch theme for recording.
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-6">
          <div className="flex flex-col gap-2">
            <Label>Card theme</Label>
            <Select
              value={currentTheme}
              onValueChange={(v) => setCurrentTheme(v as ThemeName)}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableThemes.map((name) => (
                  <SelectItem key={name} value={name}>
                    <span className="capitalize">{name}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Card pattern</Label>
            <Select
              value={cardPattern}
              onValueChange={(v) => setCardPattern(v as BackgroundPattern)}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PATTERN_OPTIONS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Patterns apply to Classic theme
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <Button type="button" variant="outline" onClick={handleShuffle}>
              Shuffle
            </Button>
            <Button type="button" variant="outline" onClick={handleAddRandom}>
              Add random card
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleRemoveRandom}
              disabled={deck.length <= 1}
            >
              Remove random card
            </Button>
            <Button type="button" variant="secondary" onClick={handleReset}>
              Reset to 12 cards
            </Button>
            <Button
              type="button"
              variant={showBacks ? 'default' : 'outline'}
              onClick={() => setShowBacks((v) => !v)}
            >
              {showBacks ? 'Hide backs' : 'Show backs'}
            </Button>
            <span className="text-sm text-muted-foreground self-center">
              {deck.length} card{deck.length !== 1 ? 's' : ''}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Spacer for 1280×1280 recording */}
      <div className="flex-1 min-h-[120px]" aria-hidden />

      {/* 3-card showcase: normal, +4, +2 — above main deck, stacked with fan, cursor hidden */}
      <div
        className="flex flex-col items-center justify-center w-full py-16 min-h-[320px] cursor-none"
        style={{ minHeight: '320px' }}
      >
        <div
          className="relative flex items-end justify-center"
          style={{ height: `${SHOWCASE_CARD_WIDTH / 0.7 + 24}px` }}
        >
          {SHOWCASE_3_CARDS.map((card, i) => {
            const rotation = i === 0 ? -10 : i === 1 ? 0 : 10
            const overlap = 56
            const offsetX = i * (SHOWCASE_CARD_WIDTH - overlap) - (SHOWCASE_3_CARDS.length - 1) * (SHOWCASE_CARD_WIDTH - overlap) / 2
            return (
              <div
                key={card.id}
                className="absolute flex shrink-0 transition-transform duration-200 hover:z-10 hover:scale-105 cursor-none"
                style={{
                  width: `${SHOWCASE_CARD_WIDTH}px`,
                  height: `${SHOWCASE_CARD_WIDTH / 0.7}px`,
                  left: '50%',
                  transform: `translateX(calc(-50% + ${offsetX}px)) rotate(${rotation}deg)`,
                  zIndex: i,
                }}
              >
                <UnoCard
                  {...card}
                  isDraggable={false}
                  cardWidth={SHOWCASE_CARD_WIDTH}
                  theme={currentTheme}
                  backgroundStyle={cardPattern}
                  className="!max-w-none !max-h-none w-full h-full shadow-lg !cursor-none"
                />
              </div>
            )
          })}
        </div>
      </div>

      {/* Vertical space between showcase and main deck */}
      <div className="min-h-[80px] w-full" aria-hidden />

      {/* Reverse cards by theme — playable Reverse + card back per theme; in-game these backs show each opponent's theme */}
      <div className="w-full max-w-5xl mx-4 px-4 py-12">
        <Card className="border-slate-700 bg-slate-800/80 shadow-xl overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl text-slate-100">Reverse cards by theme</CardTitle>
            <p className="text-sm text-slate-400">
              In a game, each opponent’s card back uses their theme — so you can see who’s playing which style.
            </p>
          </CardHeader>
          <CardContent className="space-y-10">
            {/* Row 1: Playable Reverse card (red 10) in each theme */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Playable Reverse card</p>
              <div className="flex flex-wrap justify-center gap-6 sm:gap-8">
                {availableThemes.map((themeName) => {
                  const reverseCardData: UnoCardProps = {
                    ...CardConverter('r101'),
                    id: `reverse-${themeName}`,
                  }
                  return (
                    <div key={themeName} className="flex flex-col items-center gap-2">
                      <div
                        className="w-[100px] sm:w-[120px] flex-shrink-0 rounded-lg overflow-hidden shadow-lg ring-1 ring-slate-600/50 hover:ring-slate-500 transition-all hover:scale-105"
                        style={{ aspectRatio: '0.7' }}
                      >
                        <UnoCard
                          {...reverseCardData}
                          isDraggable={false}
                          cardWidth={100}
                          theme={themeName}
                          backgroundStyle="wavy"
                          className="!max-w-none !max-h-none w-full h-full"
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-400 capitalize">{themeName}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            {/* Row 2: Card back (ReverseCard) per theme — what opponents see */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Card back (opponent’s hand)</p>
              <div className="flex flex-wrap justify-center gap-6 sm:gap-8">
                {availableThemes.map((themeName) => (
                  <div key={themeName} className="flex flex-col items-center gap-2">
                    <div
                      className="w-[100px] sm:w-[120px] flex-shrink-0 rounded-lg overflow-hidden shadow-lg ring-1 ring-slate-600/50 hover:ring-slate-500 transition-all hover:scale-105"
                      style={{ aspectRatio: '0.7' }}
                    >
                      <ReverseCard theme={themeName} />
                    </div>
                    <span className="text-xs font-medium text-slate-400 capitalize">{themeName}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="min-h-[60px] w-full" aria-hidden />

      {/* Main deck area – for screen recording */}
      <div className="deck-container relative flex w-full justify-center items-center px-6 py-10 min-w-0 max-w-5xl mx-4">
        <div className="w-full max-w-4xl space-y-6">
          <UnoHand
            hand={deck}
            isMobile={isMobile}
            selectedCard={selectedCard}
            onCardSelect={setSelectedCard}
            onDrop={() => {}}
            theme={currentTheme}
            cardBackgroundStyle={cardPattern}
            waveAnimation
          />

          {showBacks && (
            <div className="flex flex-col items-center gap-3">
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Card backs in this theme
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {deck.map((card, i) => (
                  <div
                    key={card.id ?? `back-${i}`}
                    className="w-[70px] sm:w-[80px]"
                    style={{ aspectRatio: '0.7' }}
                  >
                    <ReverseCard theme={currentTheme} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom spacing for square viewport */}
      <div className="min-h-[120px] w-full" aria-hidden />
    </div>
  )

  return (
    <>
      <CustomDragLayer />
      <DragBackdrop />
      <div
        className="w-full min-h-screen bg-[#25262a]"
        style={{ minHeight: '100vh' }}
      >
        {content}
      </div>
    </>
  )
}

