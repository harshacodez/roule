import history from '@/history'
import { useUserStore } from '@/stores/userStore'
import { buyWithCoins, startCheckout, getPaymentErrorMessage } from '@/api/payments'
import useShopStore from '@/stores/shopStore'
import { MONOPOLY_THEME_OPTIONS } from '@/components/CustomizationDialog/options'
import GamePiece from '@/components/GamePiece'
import Dice from '@/components/boards/board-components/DiceComponent'
import type { DiceProps } from '@/components/boards/board-components/dice/types'
import type { PieceType } from '@/components/pieces/types'
import { Play, ShoppingCart, Sparkles, Zap, CheckCircle2 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '../ui/dialog'

export default function StoreCard({
  title,
  description,
  price,
  productId,
  planId,
  imgUrl,
  isPopular = false,
  discount = 0,
  dice,
  previewVideo,
  posterUrl,
  tycoonThemeId,
  ludoThemeId,
  isCoins = false,
  productType,
  apiProductId,
  isPurchased = false,
  onPurchaseSuccess,
  tokenPieceId,
  diceZdogTexture,
}: {
  title: string
  description: string
  price: number
  productId: string
  planId?: string
  imgUrl?: string
  isPopular?: boolean
  discount?: number
  dice?: string
  previewVideo?: string
  posterUrl?: string
  tycoonThemeId?: string
  ludoThemeId?: string
  isCoins?: boolean
  productType?: string
  apiProductId?: string
  isPurchased?: boolean
  onPurchaseSuccess?: () => void
  /** When set, card background shows this game piece (e.g. store tokens). */
  tokenPieceId?: PieceType
  /** Live Zdog die (store dice skins) — replaces MP4 previews when set. */
  diceZdogTexture?: DiceProps['texture']
}) {
  const userStore = useUserStore()
  const [isLoading, setIsLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [successType, setSuccessType] = useState<'coins' | 'checkout' | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  
  // Modals
  const [previewOpen, setPreviewOpen] = useState(false)
  const [tycoonPreviewOpen, setTycoonPreviewOpen] = useState(false)
  const [ludoPreviewOpen, setLudoPreviewOpen] = useState(false)
  const [dicePreviewOpen, setDicePreviewOpen] = useState(false)
  const previewVideoRef = useRef<HTMLVideoElement>(null)

  const originalPrice = discount > 0 ? price / (1 - discount / 100) : price
  const showPreviewButton = !!(previewVideo || tycoonThemeId || ludoThemeId || diceZdogTexture)

  useEffect(() => {
    if (previewOpen && previewVideoRef.current) {
      previewVideoRef.current.play().catch(() => {})
    } else if (!previewOpen && previewVideoRef.current) {
      previewVideoRef.current.pause()
    }
  }, [previewOpen])

  const apiProductType = (): "ludo" | "uno" | "dice" | "monopoly" | "token" | null => {
    if (productType === "dice") return "dice"
    if (productType === "ludo-board") return "ludo"
    if (productType === "uno-deck") return "uno"
    if (productType === "tycoon-deck") return "monopoly"
    if (productType === "token") return "token"
    return null
  }

  const handleBuy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (userStore.user.isAnon) {
      toast.error('Please login to buy this product')
      buttonRef.current?.click()
      return
    }
    if (planId) {
      history.push(`/checkout?planId=${planId}`)
      return
    }
    
    setIsLoading(true)
    try {
      if (isCoins) {
        const apiType = apiProductType()
        if (!apiType) {
          toast.error('Invalid product type')
          return
        }
        
        const backendProductId = apiProductId ?? title
        const result = await buyWithCoins(backendProductId, apiType)
        useShopStore.getState().setBalance(result.newBalance)
        onPurchaseSuccess?.()
        setSuccessType('coins')
        setShowSuccess(true)
        toast.success('Purchased!')
        setTimeout(() => {
          setShowSuccess(false)
          setSuccessType(null)
        }, 2000)
      } else {
        await startCheckout(productId)
      }
    } catch (error) {
      toast.error(getPaymentErrorMessage(error), { duration: 4000 })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePreviewClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (tycoonThemeId) setTycoonPreviewOpen(true)
    else if (ludoThemeId) setLudoPreviewOpen(true)
    else if (diceZdogTexture) setDicePreviewOpen(true)
    else setPreviewOpen(true)
  }

  return (
    <div className="relative group w-full h-[180px] sm:h-[220px] rounded-xl overflow-hidden cursor-pointer bg-zinc-950 border border-white/10 hover:border-primary/50 transition-colors shadow-lg hover:shadow-primary/20 select-none">
      
      {/* Hidden Login Trigger */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button ref={buttonRef} className="hidden" />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>LOGIN TO CONTINUE!</AlertDialogTitle>
            <AlertDialogDescription>Please login to continue with your purchase.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => history.push('/login')}>Login / Signup</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Smart Media Background Engine */}
      <div className="absolute inset-0 overflow-hidden">
        {tokenPieceId ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-zinc-900 via-zinc-950 to-black">
            <GamePiece piece={tokenPieceId} color="#c084fc" size={112} className="drop-shadow-2xl" />
          </div>
        ) : null}
        {diceZdogTexture ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-zinc-900 via-zinc-950 to-black pointer-events-none">
            <Dice
              size={112}
              texture={diceZdogTexture}
              defaultValue={5}
              chromeless
              triggers={[]}
              viewRotateX={0.22}
              viewRotateY={-0.38}
              autoRotate
              autoRotateSpeed={0.013}
              zoomMultiplier={1.5}
            />
          </div>
        ) : null}
        {(() => {
          const useLegacyDiceVideo = Boolean(dice) && !diceZdogTexture
          const targetUrl =
            imgUrl || (useLegacyDiceVideo ? `/themes/${dice}_preview.mp4` : null) || posterUrl || previewVideo
          if (!targetUrl) {
            if (tokenPieceId || diceZdogTexture) return null
            return <div className="w-full h-full bg-zinc-900" />
          }
          
          const isVideo = /\.(mp4|webm|ogg)$/i.test(targetUrl) || useLegacyDiceVideo

          if (isVideo) {
            return (
              <video 
                src={targetUrl}
                poster={useLegacyDiceVideo ? `/themes/${dice}_thumbnail.webp` : undefined} 
                autoPlay loop muted playsInline 
                className="w-full h-full object-cover opacity-100 group-hover:scale-105 transition-transform duration-500 pointer-events-none" 
              />
            );
          }
          return (
            <img 
              src={targetUrl} 
              alt={title} 
              className="w-full h-full object-cover opacity-100 group-hover:scale-105 transition-transform duration-500 pointer-events-none" 
            />
          );
        })()}
        
        {/* FIX 1: Heavy Bottom Scrim. Much darker to ensure text pops on pure white backgrounds */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent pointer-events-none" />
      </div>

      {/* Floating Top Elements */}
      <div className="absolute top-2 left-2 right-2 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-1">
          {discount > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-sm uppercase tracking-wider shadow-md w-fit">
              Save {discount}%
            </span>
          )}
          {isPopular && (
            <span className="bg-yellow-400 text-black text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-md flex items-center gap-1 w-fit">
              <Sparkles className="w-2.5 h-2.5" /> Hot
            </span>
          )}
        </div>

        {/* Preview Button */}
        {showPreviewButton && (
          <button 
            onClick={handlePreviewClick}
            className="pointer-events-auto bg-black/40 hover:bg-white text-white hover:text-black backdrop-blur-md p-2 rounded-full border border-white/20 transition-all active:scale-95 shadow-lg group/play"
            aria-label="Preview"
          >
            <Play className="w-3.5 h-3.5 fill-current group-hover/play:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>

      {/* Bottom Content Area */}
      <div className="absolute inset-x-0 bottom-0 p-3 flex flex-col gap-1.5 sm:gap-2">
        
        {/* Title & Description with Drop Shadows */}
        <div className="flex justify-between items-end gap-2">
          <div className="min-w-0 flex-1">
            {/* FIX 2: Added drop-shadow-md for maximum contrast */}
            <h3 className="text-white font-black text-sm sm:text-lg leading-tight truncate drop-shadow-md">{title}</h3>
            {description && <p className="text-zinc-200 text-[10px] sm:text-xs truncate font-medium drop-shadow-md">{description}</p>}
          </div>
        </div>

        {/* FIX 3: Action Row Layout Collision Fix */}
        <div className="flex items-center justify-between pt-1.5 sm:pt-2 border-t border-white/20 gap-2">
          
          {/* Price container: allowed to shrink and truncate if absolutely necessary */}
          <div className="flex flex-col min-w-0 flex-1">
            {discount > 0 && (
              <span className="text-zinc-400 line-through text-[9px] sm:text-[10px] font-bold leading-none mb-0.5 truncate drop-shadow-sm">
                ${originalPrice.toFixed(2)}
              </span>
            )}
            <div className="flex items-center gap-1">
              {isCoins && <img src="/singlecoin.webp" alt="coin" className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />}
              <span className="text-green-400 font-black text-[15px] sm:text-xl leading-none tracking-tight truncate drop-shadow-md">
                {isCoins ? price : `$${price.toFixed(2)}`}
              </span>
            </div>
          </div>

          {/* Button container: Forced to shrink-0 so it never gets crushed by a long price */}
          <div className="shrink-0">
            {isPurchased ? (
              <div className="h-7 sm:h-9 px-2 sm:px-4 rounded-full bg-green-500/20 text-green-400 border border-green-500/30 flex items-center gap-1 text-[10px] sm:text-xs font-bold cursor-default backdrop-blur-sm shadow-md">
                <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> <span className="hidden sm:inline">Owned</span><span className="sm:hidden">Own</span>
              </div>
            ) : (
              <Button
                onClick={handleBuy}
                disabled={isLoading}
                className={`h-7 sm:h-9 px-3 sm:px-5 rounded-full text-[10px] sm:text-sm font-black uppercase tracking-wide transition-all ${
                  showSuccess 
                    ? 'bg-green-500 text-white hover:bg-green-600' 
                    : 'bg-white text-black hover:bg-green-500 hover:text-white shadow-[0_0_15px_rgba(255,255,255,0.15)] hover:shadow-green-500/40'
                }`}
              >
                {isLoading ? (
                  <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : showSuccess ? (
                  <>
                    <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 sm:mr-1" /> <span className="hidden sm:inline">{successType === 'coins' ? 'Done' : 'Wait...'}</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1 sm:mr-1.5" /> Buy
                  </>
                )}
              </Button>
            )}
          </div>

        </div>
      </div>

      {/* --- PREVIEW MODALS REMAIN UNCHANGED --- */}
      {previewVideo && (
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent
            showCloseButton={true}
            className="max-w-[96vw] max-h-[96vh] w-full h-full sm:max-w-[90vw] sm:max-h-[90vh] bg-black border-0 p-0 gap-0 overflow-hidden rounded-xl shadow-2xl [&>button]:top-3 [&>button]:right-3 [&>button]:z-50 [&>button]:bg-white/10 [&>button]:hover:bg-white/20 [&>button]:text-white [&>button]:rounded-full [&>button]:p-2"
            onPointerDownOutside={(e) => e.target === e.currentTarget && setPreviewOpen(false)}
            onEscapeKeyDown={() => setPreviewOpen(false)}
          >
            <DialogTitle className="sr-only">{title} preview</DialogTitle>
            <div className="absolute inset-0 flex items-center justify-center min-h-0">
              <video
                ref={previewVideoRef}
                src={previewVideo}
                autoPlay loop muted playsInline controls={false}
                className="max-w-full max-h-[96vh] w-auto h-auto object-contain"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {tycoonThemeId && (
        <Dialog open={tycoonPreviewOpen} onOpenChange={setTycoonPreviewOpen}>
          <DialogContent
            showCloseButton={true}
            className="max-w-[96vw] max-h-[96vh] w-full h-full sm:max-w-[90vw] sm:max-h-[90vh] bg-black border-0 p-0 gap-0 overflow-hidden rounded-xl shadow-2xl [&>button]:top-3 [&>button]:right-3 [&>button]:z-50 [&>button]:bg-white/10 [&>button]:hover:bg-white/20 [&>button]:text-white [&>button]:rounded-full [&>button]:p-2"
            onPointerDownOutside={(e) => e.target === e.currentTarget && setTycoonPreviewOpen(false)}
            onEscapeKeyDown={() => setTycoonPreviewOpen(false)}
          >
            <DialogTitle className="sr-only">{title} board preview</DialogTitle>
            <div className="absolute inset-0 flex items-center justify-center min-h-0 p-4">
              <img
                src={MONOPOLY_THEME_OPTIONS.find((o) => o.id === tycoonThemeId)?.previewMedia ?? `/themes/monopoly/previews/${tycoonThemeId}_preview.png`}
                alt={`${title} board preview`}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {ludoThemeId && (
        <Dialog open={ludoPreviewOpen} onOpenChange={setLudoPreviewOpen}>
          <DialogContent
            showCloseButton={true}
            className="max-w-[96vw] max-h-[96vh] w-full h-full sm:max-w-[90vw] sm:max-h-[90vh] bg-black border-0 p-0 gap-0 overflow-hidden rounded-xl shadow-2xl [&>button]:top-3 [&>button]:right-3 [&>button]:z-50 [&>button]:bg-white/10 [&>button]:hover:bg-white/20 [&>button]:text-white [&>button]:rounded-full [&>button]:p-2"
            onPointerDownOutside={(e) => e.target === e.currentTarget && setLudoPreviewOpen(false)}
            onEscapeKeyDown={() => setLudoPreviewOpen(false)}
          >
            <DialogTitle className="sr-only">{title} board preview</DialogTitle>
            <div className="absolute inset-0 flex items-center justify-center min-h-0 p-4">
              <video src={`/themes/ludo/${ludoThemeId}_preview.mp4`} autoPlay loop muted playsInline className="max-w-full max-h-full object-contain" />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {diceZdogTexture && (
        <Dialog open={dicePreviewOpen} onOpenChange={setDicePreviewOpen}>
          <DialogContent
            showCloseButton={true}
            className="max-w-[96vw] w-[min(96vw,440px)] border border-cyan-500/25 bg-zinc-950 p-0 gap-0 overflow-hidden rounded-2xl shadow-2xl shadow-cyan-500/10 ring-1 ring-white/10 [&>button]:top-3 [&>button]:right-3 [&>button]:z-50 [&>button]:bg-white/10 [&>button]:hover:bg-white/20 [&>button]:text-white [&>button]:rounded-full [&>button]:p-2"
            onPointerDownOutside={(e) => e.target === e.currentTarget && setDicePreviewOpen(false)}
            onEscapeKeyDown={() => setDicePreviewOpen(false)}
          >
            <DialogTitle className="sr-only">{title} — 3D dice preview</DialogTitle>
            <div className="relative flex min-h-[min(72vh,520px)] w-full flex-col items-center justify-center overflow-hidden">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_38%,rgba(34,211,238,0.14),transparent_58%),radial-gradient(ellipse_70%_50%_at_75%_85%,rgba(239,68,68,0.1),transparent_55%),radial-gradient(ellipse_50%_40%_at_20%_75%,rgba(168,85,247,0.08),transparent_50%)]"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute left-1/2 top-[28%] h-[45%] w-[140%] -translate-x-1/2 rounded-full bg-cyan-400/10 blur-[64px]"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                aria-hidden
              />

              <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8 px-6 pb-10 pt-14">
                {dicePreviewOpen ? (
                  <div className="flex items-center justify-center [filter:drop-shadow(0_0_28px_rgba(34,211,238,0.25))_drop-shadow(0_12px_40px_rgba(0,0,0,0.65))]">
                    <Dice
                      size={300}
                      texture={diceZdogTexture}
                      defaultValue={5}
                      chromeless
                      triggers={[]}
                      viewRotateX={0.26}
                      viewRotateY={-0.42}
                      autoRotate
                      autoRotateSpeed={0.017}
                      zoomMultiplier={1.72}
                      className="!cursor-default"
                    />
                  </div>
                ) : null}

                <div className="max-w-sm text-center">
                  <p className="bg-gradient-to-r from-white via-cyan-100 to-white bg-clip-text text-2xl font-black tracking-tight text-transparent sm:text-3xl">
                    {title}
                  </p>
                  {description ? (
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
                  ) : null}
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-cyan-500/80">
                    Live 3D preview
                  </p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}