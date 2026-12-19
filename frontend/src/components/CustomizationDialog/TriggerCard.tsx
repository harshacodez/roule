import * as React from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type TriggerCardSize = "sm" | "md" | "fill"

export interface TriggerCardProps extends React.HTMLAttributes<HTMLDivElement> {
  displayLabel: string
  displayText: string
  displayImage: string
  cardSize?: TriggerCardSize
  selectedId?: string
  renderTriggerImage?: (selectedId?: string) => React.ReactNode
}

export const TriggerCard = React.forwardRef<HTMLDivElement, TriggerCardProps>(
  ({ displayLabel, displayText, displayImage, cardSize = "md", selectedId, renderTriggerImage, ...props }, ref) => (
    <Card
      ref={ref}
      className={cn(
        "group relative overflow-hidden rounded-xl border border-white/12 bg-black/80 cursor-pointer transition-all duration-200 active:scale-95 shadow-sm hover:shadow-md",
        cardSize === "sm"
          ? "w-[110px] h-[130px] sm:w-[120px] sm:h-[140px]"
          : cardSize === "fill"
            ? "w-full h-[120px] sm:h-[130px]"
            : "w-[150px] h-[170px] sm:w-[160px] sm:h-[180px]"
      )}
      {...props}
    >
      {renderTriggerImage ? (
        <div className="absolute inset-0 h-full w-full flex items-center justify-center bg-zinc-900 group-hover:scale-110 transition-transform duration-500">
          {renderTriggerImage(selectedId)}
        </div>
      ) : (
        <img
          src={displayImage}
          alt={displayText}
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-all duration-500 group-hover:scale-110 group-hover:opacity-100"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90 pointer-events-none" />
      <div className="absolute inset-0 flex flex-col justify-end p-0 pointer-events-none">
        <div className={cn(cardSize === "md" ? "px-3" : "px-2")}>
          <span
            className={cn(
              "font-black uppercase tracking-[0.2em] text-white group-hover:text-primary transition-colors",
              cardSize === "md" ? "text-[10px]" : "text-[8px]"
            )}
          >
            {displayLabel}
          </span>
        </div>
        <div className={cn("bg-white group-hover:bg-primary transition-colors duration-300 mt-0.5", cardSize === "md" ? "py-2" : "py-1.5")}>
          <h1
            className={cn(
              "text-center font-black italic uppercase tracking-tighter text-black leading-none",
              cardSize === "md" ? "text-xl" : "text-xs"
            )}
          >
            {displayText}
          </h1>
        </div>
        <div className="h-0 group-hover:h-8 overflow-hidden transition-all duration-300 bg-black/80 flex items-center justify-center">
          <p className="text-[10px] font-bold text-white uppercase tracking-widest"></p>
        </div>
      </div>
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white/30" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white/30 group-hover:border-primary transition-colors" />
    </Card>
  )
)
TriggerCard.displayName = "TriggerCard"
