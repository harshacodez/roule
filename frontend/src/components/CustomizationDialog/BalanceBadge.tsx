import { Coins } from "lucide-react"
import { cn } from "@/lib/utils"

export function BalanceBadge({ balance }: { balance: number }) {
  return (
    <div
      className={cn(
        "absolute top-2.5 right-2.5 z-[100] flex items-center gap-1.5 px-3 py-2 rounded-full",
        "bg-background/95 dark:bg-background/90 backdrop-blur-md",
        "border border-border shadow-lg ring-1 ring-black/5",
        "text-xs font-semibold text-foreground",
        "transition-all duration-300"
      )}
    >
      <Coins className="w-4 h-4 text-amber-500 shrink-0" />
      <span>{balance.toLocaleString()}</span>
    </div>
  )
}
