import { Button } from "@/components/ui/button"
import { Coins, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface CustomizationFooterProps {
  /** Custom footer content; when set, only this is rendered */
  footer?: React.ReactNode
  /** Show purchase flow (Select/Buy with balance) */
  showPurchaseFlow?: boolean
  isSelectionOwned: boolean
  onConfirmSelect: () => void
  onBuy?: () => void | Promise<void>
  isBuying: boolean
  showInsufficientBalance: boolean
  selectionPrice: number | null
  effectiveBalance: number
  showPrice: boolean
  onCancel?: () => void
  /** Layout: 'row' for desktop (buttons in a row), 'stack' for mobile (balance message above buttons) */
  layout?: "row" | "stack"
}

const primaryButtonClass = cn(
  "flex-1 min-h-[52px] px-5 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2.5",
  "transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background",
  "bg-gradient-to-r from-primary via-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25",
  "hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] border-0"
)

const primaryButtonClassDesktop = cn(
  "min-h-[44px] min-w-[180px] px-8 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2.5",
  "transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background",
  "bg-gradient-to-r from-primary via-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25",
  "hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] border-0"
)

export function CustomizationFooter({
  footer,
  showPurchaseFlow,
  isSelectionOwned,
  onConfirmSelect,
  onBuy,
  isBuying,
  showInsufficientBalance,
  selectionPrice,
  effectiveBalance,
  showPrice,
  onCancel,
  layout = "stack",
}: CustomizationFooterProps) {
  if (footer) return <>{footer}</>

  const balanceMessage = (
    <>
      {showInsufficientBalance && (
        <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
          <Coins className="w-3.5 h-3.5" />
          You need {selectionPrice} coins (you have {effectiveBalance})
        </p>
      )}
      {showPrice && !showInsufficientBalance && (
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Coins className="w-3.5 h-3.5 text-amber-500" />
          Your balance: {effectiveBalance} coins
        </p>
      )}
    </>
  )

  const buyButton = (
    <button
      type="button"
      onClick={() => {
        if (showInsufficientBalance) {
          // Not enough coins: open the store in a new tab.
          window.open("/store", "_blank", "noopener,noreferrer")
        } else {
          onBuy?.()
        }
      }}
      disabled={isBuying}
      className={cn(
        layout === "stack" ? primaryButtonClass : primaryButtonClassDesktop,
        "disabled:pointer-events-none disabled:opacity-50",
        showInsufficientBalance && "opacity-90"
      )}
    >
      {isBuying ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          <span>Purchasing...</span>
        </>
      ) : showInsufficientBalance ? (
        <>
          <Coins className="w-5 h-5 text-amber-300 shrink-0" />
          <span>Buy Coins</span>
        </>
      ) : showPrice ? (
        <>
          <Coins className="w-5 h-5 text-amber-300 shrink-0" />
          <span>Buy for {selectionPrice}</span>
        </>
      ) : (
        "Buy"
      )}
    </button>
  )

  if (!showPurchaseFlow) {
    return (
      <div className="flex flex-row gap-3">
        {onCancel && layout === "row" && (
          <Button variant="ghost" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button className="flex-1" size="lg" variant="outline" onClick={onConfirmSelect}>
          Select
        </Button>
      </div>
    )
  }

  if (layout === "stack") {
    return (
      <div className="flex flex-col gap-2 w-full">
        {balanceMessage}
        <div className="flex flex-row items-center gap-3 w-full">
          {isSelectionOwned ? (
            <>
              <button type="button" onClick={onConfirmSelect} className={primaryButtonClass}>
                Select
              </button>
              <Button variant="outline" size="lg" className="min-w-[80px] opacity-60" disabled>
                Buy
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="lg" className="flex-1 min-w-0 opacity-60" disabled>
                Select
              </Button>
              {buyButton}
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      {onCancel && (
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      )}
      <div className="flex flex-col gap-2 items-end">
        {balanceMessage}
        <div className="flex items-center gap-3">
          {isSelectionOwned ? (
            <>
              <button type="button" onClick={onConfirmSelect} className={primaryButtonClassDesktop}>
                Select
              </button>
              <Button variant="outline" className="min-w-[100px] opacity-60" disabled>
                Buy
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="min-w-[100px] opacity-60" disabled>
                Select
              </Button>
              {buyButton}
            </>
          )}
        </div>
      </div>
    </>
  )
}
