import * as React from "react"
import { LayoutGrid } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CustomizationOption } from "./types"

function ThemeCard({
  option,
  isSelected,
  isOwned,
  onOptionClick,
  renderOptionThumbnail,
}: {
  option: CustomizationOption
  isSelected: boolean
  isOwned: boolean
  onOptionClick: (id: string, isOwned: boolean) => void
  renderOptionThumbnail?: (option: CustomizationOption) => React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-xl border p-2 text-center text-xs transition-all cursor-pointer group relative overflow-hidden",
        isOwned && "hover:bg-accent hover:border-primary/50",
        !isOwned && "opacity-85",
        isSelected && "border-primary bg-accent/50 ring-2 ring-primary/20 shadow-sm"
      )}
      onClick={() => onOptionClick(option.id, isOwned)}
    >
      <div className="aspect-square w-full rounded-lg bg-muted/50 group-hover:scale-105 transition-transform duration-300 relative overflow-hidden flex items-center justify-center">
        {renderOptionThumbnail ? (
          renderOptionThumbnail(option)
        ) : option.thumbnail ? (
          <img src={option.thumbnail} alt={option.title} className="w-full h-full rounded-md object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <span className="text-muted-foreground text-xs">{option.title}</span>
          </div>
        )}
        {isSelected && isOwned && (
          <>
            <div className="absolute inset-0 bg-primary/10" />
            <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
              </svg>
            </div>
          </>
        )}
      </div>
      <div className="space-y-1 w-full">
        <p className={cn("font-medium leading-none truncate w-full", isSelected && isOwned && "text-primary")}>{option.title}</p>
        <p className="text-muted-foreground text-xs line-clamp-1">{option.description}</p>
      </div>
    </div>
  )
}

function CustomBoardCard({
  option,
  isSelected,
  isOwned,
  onOptionClick,
}: {
  option: CustomizationOption
  isSelected: boolean
  isOwned: boolean
  onOptionClick: (id: string, isOwned: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onOptionClick(option.id, isOwned)}
      className={cn(
        "flex items-center gap-4 w-full rounded-xl border p-4 text-left transition-all cursor-pointer group relative overflow-hidden",
        "bg-card border-border hover:border-primary/40 hover:bg-muted/40",
        !isOwned && "opacity-85",
        isSelected && "border-primary bg-primary/10 ring-2 ring-primary/25 shadow-md shadow-primary/10"
      )}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground group-hover:bg-primary/15 group-hover:text-primary transition-colors">
        <LayoutGrid className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("font-bold text-sm truncate", isSelected && isOwned && "text-primary")}>{option.title}</p>
        <p className="text-muted-foreground text-xs mt-0.5">{option.description}</p>
      </div>
      {isSelected && isOwned && (
        <div className="shrink-0 bg-primary text-primary-foreground rounded-full p-1.5 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
          </svg>
        </div>
      )}
    </button>
  )
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 py-0.5">
      <div className="h-px flex-1 bg-border/60" />
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-1 select-none">
        {label}
      </span>
      <div className="h-px flex-1 bg-border/60" />
    </div>
  )
}

export function CustomizationContent({
  className,
  options,
  selectedId,
  onOptionClick,
  renderOptionThumbnail,
  ownedIds,
  freeIds,
}: {
  className?: string
  options: CustomizationOption[]
  selectedId?: string
  onOptionClick: (id: string, isOwned: boolean) => void
  renderOptionThumbnail?: (option: CustomizationOption) => React.ReactNode
  ownedIds?: string[]
  /** IDs that are always free — used to split the grid into Free / Premium groups */
  freeIds?: string[]
}) {
  const builtInOptions = options.filter((o) => !o.isCustomBoard)
  const customBoardOptions = options.filter((o) => o.isCustomBoard === true)

  // Separate free vs premium built-in options
  const freeOptions = freeIds && freeIds.length > 0
    ? builtInOptions.filter((o) => freeIds.includes(o.id))
    : builtInOptions
  const premiumOptions = freeIds && freeIds.length > 0
    ? builtInOptions.filter((o) => !freeIds.includes(o.id))
    : []

  const hasBothSections = freeOptions.length > 0 && premiumOptions.length > 0

  const renderGrid = (items: CustomizationOption[]) => (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
      {items.map((option) => {
        const isSelected = selectedId === option.id
        const isOwned = !ownedIds || ownedIds.length === 0 || ownedIds.includes(option.id)
        return (
          <ThemeCard
            key={option.id}
            option={option}
            isSelected={isSelected}
            isOwned={isOwned}
            onOptionClick={onOptionClick}
            renderOptionThumbnail={renderOptionThumbnail}
          />
        )
      })}
    </div>
  )

  return (
    <div className={cn("space-y-4", className)}>

      {/* ── Free themes ── */}
      {freeOptions.length > 0 && (
        <div className="space-y-2.5">
          {hasBothSections && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 select-none">
                Free
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-semibold text-emerald-500">
                ✓ No purchase needed
              </span>
            </div>
          )}
          {renderGrid(freeOptions)}
        </div>
      )}

      {/* ── Divider ── */}
      {hasBothSections && <SectionDivider label="Premium" />}

      {/* ── Premium themes ── */}
      {premiumOptions.length > 0 && (
        <div className="space-y-2.5">
          {hasBothSections && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500 select-none">
                Premium
              </span>
              <span className="inline-flex items-center rounded-full bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[9px] font-semibold text-amber-500">
                🪙 Unlock with coins
              </span>
            </div>
          )}
          {renderGrid(premiumOptions)}
        </div>
      )}

      {/* ── Custom boards ── */}
      {customBoardOptions.length > 0 && (
        <div className="space-y-3">
          <SectionDivider label="Custom boards" />
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-primary" />
            Custom boards
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {customBoardOptions.map((option) => {
              const isSelected = selectedId === option.id
              const isOwned = !ownedIds || ownedIds.length === 0 || ownedIds.includes(option.id)
              return (
                <CustomBoardCard
                  key={option.id}
                  option={option}
                  isSelected={isSelected}
                  isOwned={isOwned}
                  onOptionClick={onOptionClick}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
