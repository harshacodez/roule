import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import CustomizationDialog, { LUDO_THEME_OPTIONS, MONOPOLY_THEME_OPTIONS, UNO_DECK_OPTIONS } from "@/components/CustomizationDialog"
import type { CustomizationOption } from "@/components/CustomizationDialog/types"
import { useLudoStore } from "@/stores/ludoStore"
import { useMonopolyStore } from "@/stores/monopolyStore"
import { useStarterStore } from "@/stores/starterStore"
import { useUserStore } from "@/stores/userStore"
import ReverseCard from "@/components/boards/board-components/uno/reverseCard"
import type { ThemeName } from "@/components/boards/board-components/uno/themes"
import { SendCustomization } from "@/helpers/sockets"
import { fetchMonopolyThemeById, fetchUserMonopolyThemes } from "@/api/monopolyThemes"
import { loadCustomMonopolyTheme, BUILT_IN_MONOPOLY_THEME_IDS } from "@/data/monopolyThemes"
import {
  getPurchases,
  getBalance,
  buildOwnedOptionIds,
  optionIdToProductName,
  buyWithCoins,
  getPaymentErrorMessage,
  FREE_OPTION_IDS,
} from "@/api/payments"
import { urlSlugToApiSlug } from "@/constants/gameSlugs"

export default function Customization({ gameSlug, isHost }: { gameSlug?: string; isHost?: boolean }) {
  const { theme: ludoTheme, setTheme: setLudoTheme } = useLudoStore()
  const monopolyTheme = useMonopolyStore((s) => s.theme || 'default')
  const unoDeck = useStarterStore((s) => s.deck || 'classic')
  const setUnoDeck = useStarterStore((s) => s.setDeck)
  const isAnonymous = useUserStore((s) => s.user?.isAnon === true)

  const [ludoOwnedIds, setLudoOwnedIds] = useState<string[]>([])
  const [unoOwnedIds, setUnoOwnedIds] = useState<string[]>([])
  const [monopolyOwnedIds, setMonopolyOwnedIds] = useState<string[]>([])
  const [balance, setBalance] = useState<number>(0)
  /** Resolved display name for custom Monopoly theme (UUID) when user is non-host */
  const [customMonopolyThemeName, setCustomMonopolyThemeName] = useState<string | null>(null)

  const apiSlug = urlSlugToApiSlug(gameSlug) ?? gameSlug
  const isLudo = apiSlug === 'ludo'
  const isMonopoly = apiSlug === 'monopoly'
  const isUno = apiSlug === 'uno'

  useEffect(() => {
    if (isLudo && isHost) {
      getPurchases("ludo")
        .then((data) => setLudoOwnedIds(buildOwnedOptionIds("ludo", data)))
        .catch(() => setLudoOwnedIds(buildOwnedOptionIds("ludo", { purchases: [] })))
    }
  }, [isLudo, isHost])

  useEffect(() => {
    if (isUno) {
      getPurchases("uno")
        .then((data) => setUnoOwnedIds(buildOwnedOptionIds("uno", data)))
        .catch(() => setUnoOwnedIds(buildOwnedOptionIds("uno", { purchases: [] })))
    }
  }, [isUno])

  useEffect(() => {
    if (isMonopoly && isHost) {
      getPurchases("monopoly")
        .then((data) => setMonopolyOwnedIds(buildOwnedOptionIds("monopoly", data)))
        .catch(() => setMonopolyOwnedIds(buildOwnedOptionIds("monopoly", { purchases: [] })))
    }
  }, [isMonopoly, isHost])

  // Resolve custom Monopoly theme display name for non-host (theme id is UUID)
  useEffect(() => {
    if (!isMonopoly || isHost) {
      setCustomMonopolyThemeName(null)
      return
    }
    const builtIn = MONOPOLY_THEME_OPTIONS.find((o) => o.id === monopolyTheme) ?? BUILT_IN_MONOPOLY_THEME_IDS.has(monopolyTheme)
    if (builtIn) {
      setCustomMonopolyThemeName(null)
      return
    }
    let cancelled = false
    setCustomMonopolyThemeName(null)
    fetchMonopolyThemeById(monopolyTheme)
      .then((payload) => {
        if (!cancelled && payload?.name) setCustomMonopolyThemeName(payload.name)
      })
      .catch(() => {
        if (!cancelled) setCustomMonopolyThemeName("Custom board")
      })
    return () => {
      cancelled = true
    }
  }, [isMonopoly, isHost, monopolyTheme])

  useEffect(() => {
    if (isLudo || isUno || isMonopoly) {
      getBalance()
        .then(({ balance: b }) => setBalance(typeof b === "number" ? b : 0))
        .catch(() => setBalance(0))
    }
  }, [isLudo, isUno, isMonopoly])

  // Custom Monopoly themes are loaded only when the user opens the "Custom themes" tab in the theme dialog (lazy).
  const loadCustomMonopolyOptions = useCallback(
    () =>
      fetchUserMonopolyThemes().then((themes) =>
        themes.map((t) => ({
          id: t.themeId,
          title: t.name || t.themeId,
          description: "Custom board",
          mediaType: "none" as const,
          isCustomBoard: true,
        }))
      ),
    []
  )

  const refreshLudoPurchases = useCallback(() => {
    getPurchases("ludo")
      .then((data) => setLudoOwnedIds(buildOwnedOptionIds("ludo", data)))
      .catch(() => setLudoOwnedIds(buildOwnedOptionIds("ludo", { purchases: [] })))
  }, [])

  const refreshUnoPurchases = useCallback(() => {
    getPurchases("uno")
      .then((data) => setUnoOwnedIds(buildOwnedOptionIds("uno", data)))
      .catch(() => setUnoOwnedIds(buildOwnedOptionIds("uno", { purchases: [] })))
  }, [])

  const refreshMonopolyPurchases = useCallback(() => {
    getPurchases("monopoly")
      .then((data) => setMonopolyOwnedIds(buildOwnedOptionIds("monopoly", data)))
      .catch(() => setMonopolyOwnedIds(buildOwnedOptionIds("monopoly", { purchases: [] })))
  }, [])

  const refreshBalance = useCallback(() => {
    getBalance()
      .then(({ balance: b }) => setBalance(typeof b === "number" ? b : 0))
      .catch(() => setBalance(0))
  }, [])

  const handleOpenLudo = useCallback(() => {
    refreshLudoPurchases()
    refreshBalance()
  }, [refreshLudoPurchases, refreshBalance])

  const handleOpenUno = useCallback(() => {
    refreshUnoPurchases()
    refreshBalance()
  }, [refreshUnoPurchases, refreshBalance])

  const handleOpenMonopoly = useCallback(() => {
    refreshMonopolyPurchases()
    refreshBalance()
  }, [refreshMonopolyPurchases, refreshBalance])

  const handleBuyMonopoly = useCallback(async (optionId: string) => {
    const productName = optionIdToProductName(optionId, "monopoly")
    if (!productName) {
      toast.error("Product not found")
      return
    }
    try {
      await buyWithCoins(productName, "monopoly")
      refreshMonopolyPurchases()
      refreshBalance()
      useMonopolyStore.getState().setTheme(optionId)
      SendCustomization({ theme: optionId })
      toast.success("Theme unlocked!", {
        description: `${productName} is now yours. Enjoy!`,
        duration: 3000,
      })
    } catch (err: unknown) {
      toast.error(getPaymentErrorMessage(err), { duration: 4000 })
      throw err
    }
  }, [refreshMonopolyPurchases, refreshBalance])

  const handleBuyLudo = useCallback(async (optionId: string) => {
    const productName = optionIdToProductName(optionId, "ludo")
    if (!productName) {
      toast.error("Product not found")
      return
    }
    try {
      await buyWithCoins(productName, "ludo")
      refreshLudoPurchases()
      refreshBalance()
      setLudoTheme(optionId)
      SendCustomization({ theme: optionId })
      toast.success("Theme unlocked!", {
        description: `${productName} is now yours. Enjoy!`,
        duration: 3000,
      })
    } catch (err: unknown) {
      toast.error(getPaymentErrorMessage(err), { duration: 4000 })
      throw err
    }
  }, [refreshLudoPurchases, refreshBalance, setLudoTheme])

  const handleBuyUno = useCallback(async (optionId: string) => {
    const productName = optionIdToProductName(optionId, "uno")
    if (!productName) {
      toast.error("Product not found")
      return
    }
    try {
      await buyWithCoins(productName, "uno")
      refreshUnoPurchases()
      refreshBalance()
      setUnoDeck(optionId)
      SendCustomization({ deck: optionId })
      toast.success("Deck unlocked!", {
        description: `${productName} is now yours. Enjoy!`,
        duration: 3000,
      })
    } catch (err: unknown) {
      toast.error(getPaymentErrorMessage(err), { duration: 4000 })
      throw err
    }
  }, [refreshUnoPurchases, refreshBalance, setUnoDeck])

  const handleLudoThemeSelect = useCallback(
    (themeId: string) => {
      setLudoTheme(themeId)
      SendCustomization({ theme: themeId })
    },
    [setLudoTheme]
  )

  const handleMonopolyThemeSelect = useCallback((themeId: string) => {
    // Store chosen theme locally for theme tester / lobby preview.
    useMonopolyStore.getState().setTheme(themeId)
    // Notify backend so MonopolyBoardTheme is updated before game start.
    SendCustomization({ theme: themeId })
    // Pre-warm the theme cache for the host. Non-host players populate the cache via the
    // lobby board preview rendered in Customization.tsx, but the host never renders that
    // preview. Without this, the host's first render of MonopolyBoard is always a cache
    // miss and falls back to the default theme layout.
    if (!BUILT_IN_MONOPOLY_THEME_IDS.has(themeId)) {
      loadCustomMonopolyTheme(themeId)
    }
  }, [])

  const handleUnoDeckSelect = useCallback((deckId: string) => {
    setUnoDeck(deckId)
    SendCustomization({ deck: deckId })
  }, [setUnoDeck])

  // Uno deck picker: preview uses media from /themes/uno; trigger shows selected deck thumbnail; grid uses /themes/uno thumbnails
  if (isUno) {
    const selectedOption = UNO_DECK_OPTIONS.find((o) => o.id === unoDeck)

    const renderMedia = useCallback((url: string, alt: string, className: string) => {
      const isVideo = /\.(mp4|webm|ogg)$/i.test(url)
      if (isVideo) {
        return (
          <video
            src={url}
            muted
            loop
            playsInline
            autoPlay
            className={className}
          />
        )
      }
      return <img src={url} alt={alt} className={className} />
    }, [])

    const renderTriggerImage = useCallback(
      (selectedId?: string) => {
        const id = selectedId || unoDeck
        const opt = UNO_DECK_OPTIONS.find((o) => o.id === id)
        if (opt?.thumbnail) {
          return renderMedia(
            opt.thumbnail,
            opt.title,
            "w-full h-full object-cover"
          )
        }
        return (
          <div className="w-full h-full flex items-center justify-center p-2">
            <div className="w-full max-w-[80px] aspect-[0.7] rounded overflow-hidden shadow-md">
              <ReverseCard theme={(id || 'classic') as ThemeName} />
            </div>
          </div>
        )
      },
      [unoDeck, renderMedia]
    )

    const renderUnoOptionThumbnail = useCallback(
      (option: { id: string; title: string; thumbnail?: string }) => {
        if (option.thumbnail) {
          return (
            <div className="w-full h-full rounded-md overflow-hidden bg-muted/50">
              {renderMedia(
                option.thumbnail,
                option.title,
                "w-full h-full rounded-md object-cover"
              )}
            </div>
          )
        }
        return (
          <div className="w-full h-full flex items-center justify-center p-1">
            <div className="w-full max-w-[56px] aspect-[0.7] rounded overflow-hidden shadow-md">
              <ReverseCard theme={option.id as ThemeName} />
            </div>
          </div>
        )
      },
      [renderMedia]
    )

    return (
      <CustomizationDialog
        type="deck"
        game="uno"
        title="Choose Deck"
        description="Pick your card style. Other players will see your theme on your card backs."
        selectedId={unoDeck}
        onSelect={handleUnoDeckSelect}
        ownedIds={unoOwnedIds}
        onBuy={handleBuyUno}
        balance={balance}
        onOpen={handleOpenUno}
        triggerLabel={selectedOption?.title ?? unoDeck.charAt(0).toUpperCase() + unoDeck.slice(1)}
        triggerText="CHOOSE DECK"
        renderTriggerImage={renderTriggerImage}
        renderOptionThumbnail={renderUnoOptionThumbnail}
        cardSize="sm"
      />
    )
  }

  if (!isLudo && !isMonopoly) return null

  // Ludo theme picker
  if (isLudo) {
    return isHost ? (
      <CustomizationDialog
        type="theme"
        game="ludo"
        title="Choose Board Theme"
        description="Select a visual theme for the Ludo board"
        selectedId={ludoTheme}
        onSelect={handleLudoThemeSelect}
        ownedIds={ludoOwnedIds}
        onBuy={handleBuyLudo}
        balance={balance}
        onOpen={handleOpenLudo}
        triggerLabel={ludoTheme.charAt(0).toUpperCase() + ludoTheme.slice(1)}
        triggerText="CHOOSE THEME"
        triggerImage={`/themes/ludo/${ludoTheme}_thumbnail.webp`}
        cardSize="sm"
      />
    ) : (
      <div className="px-2 py-1">
        <p className="text-xs text-muted-foreground">Board Theme</p>
        <p className="text-sm font-medium">
          {LUDO_THEME_OPTIONS.find((o) => o.id === ludoTheme)?.title ?? (ludoTheme.charAt(0).toUpperCase() + ludoTheme.slice(1))}
        </p>
        <p className="text-xs text-muted-foreground">Only the host can change the theme</p>
      </div>
    )
  }

  // Trigger display: built-in from MONOPOLY_THEME_OPTIONS; custom theme shows "Custom board" (custom list loads only in Custom tab).
  const selectedMonopolyOption: CustomizationOption | undefined =
    MONOPOLY_THEME_OPTIONS.find((o) => o.id === monopolyTheme) ??
    (BUILT_IN_MONOPOLY_THEME_IDS.has(monopolyTheme)
      ? undefined
      : {
          id: monopolyTheme,
          title: "Custom board",
          description: "Your custom board",
          mediaType: "none" as const,
          isCustomBoard: true,
        })
  const monopolyTriggerThumbnail =
    selectedMonopolyOption?.thumbnail ?? "/themes/monopoly/previews/default_thumbnail.webp"

  // Monopoly theme picker — owned = only what's in purchases (Firestore). Custom boards are NOT owned until purchased (board UUID must be in purchases collection).
  const renderMonopolyOptionThumbnail = useCallback((option: CustomizationOption) => {
    if (option.isCustomBoard || !option.thumbnail) {
      return (
        <div className="w-full h-full flex items-center justify-center p-3 rounded-lg bg-gradient-to-br from-muted/80 to-muted border border-border/80 shadow-inner">
          <span className="text-sm font-semibold text-center text-foreground line-clamp-2 leading-tight">
            {option.title}
          </span>
        </div>
      )
    }
    return (
      <img
        src={option.thumbnail}
        alt={option.title}
        className="w-full h-full rounded-md object-cover"
      />
    )
  }, [])

  const monopolyRenderTriggerImage = useCallback(
    (selectedId?: string) => {
      const id = selectedId ?? monopolyTheme
      const opt =
        MONOPOLY_THEME_OPTIONS.find((o) => o.id === id) ??
        (BUILT_IN_MONOPOLY_THEME_IDS.has(id)
          ? undefined
          : { id, title: "Custom board", thumbnail: undefined, isCustomBoard: true as const })
      if (opt?.isCustomBoard) {
        return (
          <div className="w-full h-full flex items-center justify-center p-2 rounded-md bg-muted/80 border border-border/80">
            <span className="text-xs font-semibold text-center text-foreground line-clamp-2">
              {opt.title}
            </span>
          </div>
        )
      }
      if (opt?.thumbnail) {
        return <img src={opt.thumbnail} alt={opt.title} className="w-full h-full object-cover rounded-md" />
      }
      return <img src={monopolyTriggerThumbnail} alt="" className="w-full h-full object-cover rounded-md" />
    },
    [monopolyTheme, monopolyTriggerThumbnail]
  )

  const monopolyThemeOptionsForPicker = MONOPOLY_THEME_OPTIONS

  if (isHost) {
    return (
      <CustomizationDialog
        type="theme"
        game="monopoly"
        title="Choose Tycoon Theme"
        description="Select a visual theme for the Tycoon board"
        selectedId={monopolyTheme}
        onSelect={handleMonopolyThemeSelect}
        ownedIds={monopolyOwnedIds}
        freeIds={FREE_OPTION_IDS.monopoly}
        onBuy={handleBuyMonopoly}
        balance={balance}
        onOpen={handleOpenMonopoly}
        triggerLabel={selectedMonopolyOption?.title ?? monopolyTheme.charAt(0).toUpperCase() + monopolyTheme.slice(1)}
        triggerText="CHOOSE THEME"
        triggerImage={monopolyTriggerThumbnail}
        renderTriggerImage={monopolyRenderTriggerImage}
        cardSize="sm"
        {...(isAnonymous
          ? { options: monopolyThemeOptionsForPicker }
          : {
              themeTabs: [
                { key: "our-themes", label: "Our themes", getOptions: () => monopolyThemeOptionsForPicker },
                { key: "custom", label: "Custom themes", getOptions: loadCustomMonopolyOptions },
              ],
            })}
        renderOptionThumbnail={renderMonopolyOptionThumbnail}
      />
    )
  }

  const monopolyDisplayName =
    MONOPOLY_THEME_OPTIONS.find((o) => o.id === monopolyTheme)?.title ??
    (customMonopolyThemeName !== null ? customMonopolyThemeName : BUILT_IN_MONOPOLY_THEME_IDS.has(monopolyTheme) ? monopolyTheme.charAt(0).toUpperCase() + monopolyTheme.slice(1) : "Custom board")

  return (
    <div className="px-2 py-1">
      <p className="text-xs text-muted-foreground">Board Theme</p>
      <p className="text-sm font-medium">{monopolyDisplayName}</p>
      <p className="text-xs text-muted-foreground">Only the host can change the theme</p>
    </div>
  )
}