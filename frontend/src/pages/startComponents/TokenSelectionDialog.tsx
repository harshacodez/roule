import CustomizationDialog, { type CustomizationOption } from '@/components/CustomizationDialog'
import GamePiece from '@/components/GamePiece'
import { Button } from '@/components/ui/button'
import { useStarterStore } from '@/stores/starterStore'
import { useUserStore } from '@/stores/userStore'
import useShopStore from '@/stores/shopStore'
import {
  buildOwnedOptionIds,
  buyWithCoins,
  getBalance,
  getPaymentErrorMessage,
  getPurchases,
  optionIdToProductName,
} from '@/api/payments'
import { Dices, Check, Ban, Palette } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { formatHex, parse } from 'culori'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

function toHex(color: string): string {
  const c = parse(color)
  return c ? formatHex(c) : '#000000'
}
function isDark(color: string): boolean {
  const hex = toHex(color)
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const l = 0.299 * r + 0.587 * g + 0.114 * b
  return l < 0.5
}

interface TokenSelectionDialogProps {
  color: string
  onColorChange: (color: string) => void
  onRandomColor?: () => void
  takenColors?: string[]
  onTokenChange?: (token: string) => void
}

const PRESETS = [
  '#FF3B30', '#FF9500', '#FFCC00', '#4CD964', 
  '#5AC8FA', '#007AFF', '#5856D6', '#FF2D55', 
  '#8E8E93', '#EFEFF4', '#E5E5EA',
  '#000000', '#FFFFFF'
]

const LUDO_COLOR_MAP: Record<string, string> = {
  red: '#FF3B30',
  blue: '#007AFF',
  green: '#4CD964',
  yellow: '#FFCC00'
}

export default function TokenSelectionDialog({ color, onColorChange, onRandomColor, takenColors = [], onTokenChange }: TokenSelectionDialogProps) {
  const starterStore = useStarterStore()
  const user = useUserStore((s) => s.user)
  const isAnon = user?.isAnon === true
  const [selectedToken, setSelectedToken] = useState<string>('pawn')
  const [tokenOwnedIds, setTokenOwnedIds] = useState<string[]>([])
  const [coinBalance, setCoinBalance] = useState(0)

  const refreshTokenPurchases = useCallback(() => {
    getPurchases('token')
      .then((data) => setTokenOwnedIds(buildOwnedOptionIds('token', data)))
      .catch(() => setTokenOwnedIds(buildOwnedOptionIds('token', { purchases: [] })))
  }, [])

  const refreshBalance = useCallback(() => {
    getBalance()
      .then(({ balance: b }) => setCoinBalance(typeof b === 'number' ? b : 0))
      .catch(() => setCoinBalance(0))
  }, [])

  const handleOpenTokenDialog = useCallback(() => {
    refreshTokenPurchases()
    refreshBalance()
  }, [refreshTokenPurchases, refreshBalance])

  // Sync token with store
  useEffect(() => {
    const currentToken = starterStore.token || localStorage.getItem('token') || 'pawn'
    setSelectedToken(currentToken)
  }, [starterStore.token])

  useEffect(() => {
    refreshTokenPurchases()
  }, [refreshTokenPurchases, user?.uid])

  const handleBuyToken = useCallback(
    async (optionId: string) => {
      if (isAnon) {
        toast.message('Sign in required', {
          description: 'Use a full account to buy premium tokens with coins.',
        })
        throw new Error('sign_in_required')
      }
      const productName = optionIdToProductName(optionId, 'token')
      if (!productName) {
        toast.error('Product not found')
        throw new Error('unknown_token_product')
      }
      try {
        const result = await buyWithCoins(productName, 'token')
        useShopStore.getState().setBalance(result.newBalance)
        refreshTokenPurchases()
        refreshBalance()
        setSelectedToken(optionId)
        starterStore.setToken(optionId)
        onTokenChange?.(optionId)
        toast.success('Token unlocked!', {
          description: `${productName} is now yours.`,
          duration: 3000,
        })
      } catch (err: unknown) {
        toast.error(getPaymentErrorMessage(err), { duration: 4000 })
        throw err
      }
    },
    [isAnon, onTokenChange, refreshBalance, refreshTokenPurchases, starterStore]
  )

  const handleApply = (id: string) => {
    setSelectedToken(id)
    starterStore.setToken(id)
    onTokenChange?.(id)
  }

  const handleRandomColor = () => {
    if (onRandomColor) {
      onRandomColor()
    } else {
      // Fallback
      const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')
      onColorChange(randomColor)
    }
  }

  const isColorTaken = (c: string) => {
    return takenColors.some(tc => toHex(tc) === toHex(c))
  }
  
  const isSelectedColor = (c: string) => {
    return toHex(color) === toHex(c)
  }

  const renderOptionThumbnail = (option: CustomizationOption) => {
    return (
      <GamePiece piece={option.id as any} color={color} size={56} />
    )
  }

  const extraContent = (
    <div className="flex flex-col md:flex-row gap-6 p-6 bg-secondary/20 rounded-xl items-start">
      {/* Visual Preview */}
      <div className="flex-shrink-0 mx-auto md:mx-0">
        <div className="h-40 w-40 flex items-center justify-center bg-gradient-to-br from-background to-muted rounded-2xl border shadow-inner">
           <GamePiece piece={selectedToken as any} color={color} size={80} className="drop-shadow-2xl" />
        </div>
        <p className="text-center text-xs text-muted-foreground mt-3 font-medium uppercase tracking-wider">Preview</p>
      </div>

      {/* Color Controls */}
      <div className="flex-1 w-full space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Choose Color</h3>
             {starterStore.gameType !== 'ludo' && (
               <Button variant="ghost" size="sm" onClick={handleRandomColor} className="h-8 text-xs gap-2 hover:bg-primary/10 hover:text-primary">
                  <Dices className="w-3 h-3" /> Randomize
               </Button>
             )}
          </div>
          
          <div className="flex flex-wrap gap-3">
             {starterStore.gameType === 'ludo' ? (
                Object.entries(LUDO_COLOR_MAP).map(([name, hex]) => {
                  const isSelected = color === name
                  const isTaken = takenColors.includes(name) && !isSelected
                  
                  return (
                    <button
                      key={name}
                      onClick={() => !isTaken && onColorChange(name)}
                      disabled={isTaken}
                      className={cn(
                        "w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center relative group shadow-sm",
                        isSelected ? "border-primary scale-110 shadow-lg ring-2 ring-primary/20" : "border-transparent opacity-80 hover:opacity-100 hover:scale-105 hover:border-border",
                        isTaken && "opacity-20 cursor-not-allowed grayscale"
                      )}
                      style={{ backgroundColor: hex }}
                      title={name.charAt(0).toUpperCase() + name.slice(1)}
                    >
                        {isSelected && <div className="absolute inset-0 rounded-full ring-2 ring-white/50" />}
                    </button>
                  )
                })
             ) : (
               PRESETS.map((c) => {
                  const taken = isColorTaken(c) && !isSelectedColor(c)
                  return (
                    <button
                      key={c}
                      onClick={() => !taken && onColorChange(c)}
                      disabled={taken}
                      className={cn(
                        "w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center relative group shadow-sm",
                        isSelectedColor(c) ? "border-primary scale-110 shadow-lg ring-2 ring-primary/20" : "border-transparent opacity-80 hover:opacity-100 hover:scale-105 hover:border-border",
                        taken && "opacity-20 cursor-not-allowed grayscale"
                      )}
                      style={{ backgroundColor: c }}
                    >
                      {isSelectedColor(c) && <Check className={cn("w-6 h-6 drop-shadow-md", isDark(c) ? "text-white" : "text-black")} />}
                      {taken && <Ban className="w-5 h-5 text-red-500" />}
                    </button>
                  )
               })
             )}
             
             {/* Custom Color Trigger - Only for non-Ludo games */}
             {starterStore.gameType !== 'ludo' && (
               <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-dashed border-muted-foreground/30 hover:border-primary transition-all cursor-pointer group flex items-center justify-center hover:scale-105 bg-background shadow-sm hover:shadow-md">
                  <input 
                    type="color" 
                    value={toHex(color)}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-[200%] h-[200%] -top-1/2 -left-1/2 p-0 border-0" 
                  />
                  <Palette className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
               </div>
             )}
          </div>
      </div>
    </div>
  )

  const renderPreviewOverlay = (_id: string) => {
      // Return null or decorative overlay if needed. 
      // Since we have the live preview in grid and hero, we might not need a huge overlay unless we want to show the 'selected' checkmark overlay which CustomizationContent handles.
      // But CustomizationDialog might show a preview section if 'token' type wasn't excluded from preview.
      // Actually 'token' type IS excluded from preview in CustomizationDialog (line 395: const showPreview = type !== 'token').
      // So renderPreviewOverlay is not used for 'token' type main preview (side panel).
      // It IS used if we were showing it.
      return null
  }

  const renderTriggerImage = (id?: string) => {
    return (
      <GamePiece piece={(id || selectedToken) as any} color={color} size={80} className="drop-shadow-2xl" />
    )
  }

  return (
    <CustomizationDialog
      type="token"
      title="Choose Token"
      description="Select your game piece style and color"
      selectedId={selectedToken}
      onSelect={handleApply}
      triggerText="CHOOSE TOKEN"
      triggerLabel={selectedToken.toUpperCase()}
      renderPreviewOverlay={renderPreviewOverlay}
      renderOptionThumbnail={renderOptionThumbnail}
      renderTriggerImage={renderTriggerImage}
      extraContent={extraContent}
      cardSize="sm"
      ownedIds={tokenOwnedIds}
      onBuy={handleBuyToken}
      balance={coinBalance}
      onOpen={handleOpenTokenDialog}
    />
  )
}
