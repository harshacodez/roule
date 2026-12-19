import ReverseCard from './reverseCard'
import type { ThemeName } from './themes/front'

export default function DrawPile({ cardsRemaining = 30, theme = 'classic' }: { cardsRemaining: number; theme?: ThemeName }) {
  // If no cards left, show an empty placeholder
  if (cardsRemaining === 0) {
    return (
      <div className="w-[70px] aspect-[0.7] border-2 border-dashed border-white/10 rounded-lg flex items-center justify-center text-white/20 text-[10px]">
        Empty
      </div>
    )
  }

  return (
    <div className="relative w-[70px] aspect-[0.7] group cursor-pointer">
      {/* Bottom Card (Visual only) 
          Elegance tweak: Tighter rotation (-2deg), lighter brightness (90 instead of 50) 
      */}
      {cardsRemaining > 2 && (
        <div className="absolute inset-0 transform -rotate-3 translate-x-[1px] translate-y-[1px]">
          <ReverseCard className="brightness-90 shadow-md pointer-events-none" theme={theme} />
        </div>
      )}

      {/* Middle Card (Visual only) 
          Elegance tweak: Subtle rotation (2deg), very slight dimming
      */}
      {cardsRemaining > 1 && (
        <div className="absolute inset-0 transform rotate-2 -translate-x-[1px] translate-y-[1px]">
          <ReverseCard className="brightness-95 shadow-md pointer-events-none" theme={theme} />
        </div>
      )}

      {/* Top Card 
          Elegance tweak: Added transition to the container div logic above/in ReverseCard
      */}
      <div className="absolute inset-0 z-10">
        <ReverseCard className="shadow-2xl ring-1 ring-white/5" theme={theme} />
      </div>
    </div>
  )
}
