import { Button } from '@/components/ui/button'
import CustomizationDialog from '@/components/CustomizationDialog'
import type { CustomizationOption } from '@/components/CustomizationDialog/types'
import Dice from '@/components/boards/board-components/DiceComponent'
import { PAYMENTS_URL } from '@/constants'
import { diceTexturePropsForOptionId } from '@/lib/diceZdog'
import { getCurrentUser } from '@/firebase/firebase'
import { getPrice } from '@/helpers/prices'
import useShopStore from '@/stores/shopStore'
import { useStarterStore } from '@/stores/starterStore'
import { apiGet, apiPost, isApiError } from '@/lib/api'
import { Loader2, Lock } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import Balance from '@/components/Balance'

type Texture = 'wood' | 'hearts' | 'forest' | 'cyberpunk' | 'lava'
const textures: Texture[] = ['wood', 'hearts', 'forest', 'cyberpunk', 'lava']

const DICE_VIEW_TILT = { viewRotateX: 0.22 as const, viewRotateY: -0.38 as const }

export default function DiceSelectionDialog() {
  // Global Stores
  const starterStore = useStarterStore()
  const shopStore = useShopStore()

  // Local State
  const [selectedTexture, setSelectedTexture] = useState<string>('default')
  const [loading, setLoading] = useState(false)
  
  // Initialize state from existing selection
  useEffect(() => {
    const currentDice = starterStore.dice || localStorage.getItem('dice') || ''
    if (textures.includes(currentDice as Texture)) {
      setSelectedTexture(currentDice)
    } else {
        // Fallback for colors or default
        setSelectedTexture('default')
    }
  }, [])

  // Check ownership
  const isBought = useMemo(() => {
    if (selectedTexture === 'default') return true
    return shopStore.boughtDiceCheck(selectedTexture)
  }, [selectedTexture, shopStore.purchasedDice])

  // Auto-select when texture changes (if bought)
  const handleTextureSelect = (id: string) => {
    setSelectedTexture(id)
    
    // Check if the new selection is bought
    const isNewSelectionBought = id === 'default' || shopStore.boughtDiceCheck(id)
    
    if (isNewSelectionBought) {
      starterStore.setDice(id)
      localStorage.setItem('dice', id)
      window.dispatchEvent(new Event('storage'))
    }
  }

  // Effect - simplified, no color logic needed

  // Price
  const price = useMemo(() => {
     if (selectedTexture === 'default') return 0
     return getPrice(selectedTexture)
  }, [selectedTexture])

  // Fetch purchases on mount
  useEffect(() => {
    const fetchPurchases = async () => {
      const user = await getCurrentUser()
      if (!user) return
      const token = await user.getIdToken()
      try {
        const data = await apiGet<{ purchases?: string[] }>(`${PAYMENTS_URL}/api/purchases/dice`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        useShopStore.setState({ purchasedDice: data?.purchases || [] })
      } catch (e) {
        console.error("Failed to fetch purchases", e)
      }
    }
    fetchPurchases()
  }, [])

  // Purchase Handler
  const handleBuy = async () => {
    if (loading) return
    setLoading(true)
    try {
      const user = await getCurrentUser()
      const token = await user?.getIdToken()
      const productId = selectedTexture.charAt(0).toUpperCase() + selectedTexture.slice(1)
      
      await apiPost(`${PAYMENTS_URL}/api/buy`, {
        productId: productId,
        userId: user?.uid || '',
      }, { headers: { Authorization: `Bearer ${token}` } })

      toast.success('Dice bought successfully')
      const purchasesData = await apiGet<{ purchases?: string[] }>(`${PAYMENTS_URL}/api/purchases/dice`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      useShopStore.setState({ purchasedDice: purchasesData?.purchases || [] })
      toast.success("Purchase confirmed!")
      starterStore.setDice(selectedTexture)
      localStorage.setItem('dice', selectedTexture)
      window.dispatchEvent(new Event('storage'))
    } catch (error) {
      if (isApiError(error) && (error.response?.data as { message?: string })?.message) {
        toast.error((error.response.data as { message: string }).message)
      } else {
        toast.error('Something went wrong')
      }
    } finally {
      setLoading(false)
    }
  }

  // Removed manual handleApply since it's auto now



  // Footer Buttons
  const footerContent = (
    <div className="flex w-full gap-2 justify-end pt-4 border-t mt-4">
       <Button variant="ghost" className="mr-auto sm:hidden">Cancel</Button>
       {!isBought ? (
          (price !== undefined && shopStore.balance < price) ? (
            <Button
              onClick={() => window.open('/store', '_blank', 'noopener,noreferrer')}
              disabled={loading}
              className="flex-1 sm:flex-none bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-white shadow-lg shadow-yellow-500/20 border-0 animate-pulse font-bold"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Buy Coins
            </Button>
          ) : (
            <Button 
              onClick={handleBuy} 
              disabled={loading}
              className="flex-1 sm:flex-none bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-white shadow-lg shadow-yellow-500/20 border-0 animate-pulse font-bold"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Buy for {price} <img src="/singlecoin.webp" className="w-4 h-4 ml-2" />
            </Button>
          )
       ) : (
           <div className="flex items-center gap-2 text-green-500 font-medium px-4">
              {/* No button needed if auto-selected, just status */}
              Selected
           </div>
       )}
    </div>
  )

  const descriptionContent = (
    <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full'>
      <span>Choose a dice texture or customize colors.</span>
      <div className='flex-shrink-0'>
        <Balance />
      </div>
    </div>
  )

  const renderDiceOptionThumbnail = useCallback(
    (option: CustomizationOption) => (
      <Dice
        size={52}
        defaultValue={5}
        chromeless
        triggers={[]}
        {...diceTexturePropsForOptionId(option.id)}
        {...DICE_VIEW_TILT}
        autoRotate
        autoRotateSpeed={0.009}
        zoomMultiplier={1.22}
      />
    ),
    []
  )

  const renderDicePreview = useCallback(
    (id: string) => (
      <div className="flex h-full w-full items-center justify-center">
        <Dice
          size={228}
          defaultValue={5}
          chromeless
          triggers={[]}
          {...diceTexturePropsForOptionId(id)}
          {...DICE_VIEW_TILT}
          autoRotate
          autoRotateSpeed={0.014}
          zoomMultiplier={1.58}
        />
      </div>
    ),
    []
  )

  const renderTriggerDice = useCallback(
    (id?: string) => {
      const sid = id ?? selectedTexture
      return (
        <Dice
          size={82}
          defaultValue={5}
          chromeless
          triggers={[]}
          {...diceTexturePropsForOptionId(sid)}
          {...DICE_VIEW_TILT}
          autoRotate
          autoRotateSpeed={0.011}
          zoomMultiplier={1.36}
        />
      )
    },
    [selectedTexture]
  )

  // Preview Overlay
  const renderPreviewOverlay = (id: string) => {
     const isItemBought = id === 'default' || shopStore.boughtDiceCheck(id)
     if (!isItemBought) {
       return (
           <div className="absolute inset-0 z-20 flex flex-col justify-end p-3 pointer-events-none">
              <div className="bg-black/80 backdrop-blur-md rounded-xl p-2 border border-yellow-500/30 flex items-center justify-between shadow-xl transform translate-y-1 transition-transform group-hover:translate-y-0">
                 <div className="flex items-center gap-2">
                    <div className="bg-yellow-500/20 p-1.5 rounded-lg">
                      <Lock className="w-3.5 h-3.5 text-yellow-500" />
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider leading-none">Premium</span>
                       <span className="text-[10px] text-zinc-400 font-medium leading-none mt-0.5">Locked</span>
                    </div>
                 </div>
                 <div className="bg-gradient-to-r from-yellow-600 to-amber-600 text-[10px] font-bold text-white px-3 py-1.5 rounded shadow-lg shadow-yellow-900/20 animate-pulse">
                    BUY
                 </div>
              </div>
           </div>
       )
     }
     return null
  }

  return (
    <CustomizationDialog
      type="dice"
      title="Select Dice"
      description={descriptionContent}
      selectedId={selectedTexture}
      onSelect={handleTextureSelect}
      triggerText="CHOOSE DICE"
      triggerLabel="CUSTOMIZE"
      renderTriggerImage={renderTriggerDice}
      footer={footerContent}
      extraContent={null}
      renderPreviewOverlay={renderPreviewOverlay}
      renderPreview={renderDicePreview}
      renderOptionThumbnail={renderDiceOptionThumbnail}
      cardSize="sm"
    />
  )
}
