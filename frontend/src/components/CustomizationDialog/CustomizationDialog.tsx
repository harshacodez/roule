import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"
import { getProductPrice } from "@/api/payments"
import type { CustomizationDialogProps } from "./types"
import type { CustomizationOption } from "./types"
import { resolveOptions } from "./options"
import { CustomizationContent } from "./CustomizationContent"
import { PreviewSection } from "./PreviewSection"
import { TriggerCard } from "./TriggerCard"
import { CustomizationFooter } from "./CustomizationFooter"

export default function CustomizationDialog({
  type,
  game,
  title,
  description,
  selectedId,
  onSelect,
  triggerImage,
  triggerLabel,
  triggerText,
  trigger,
  footer,
  extraContent,
  renderPreviewOverlay,
  renderPreview,
  renderFullscreenPreview,
  renderOptionThumbnail,
  renderTriggerImage,
  cardSize = "md",
  ownedIds,
  freeIds,
  onBuy,
  balance,
  onOpen,
  options: optionsOverride,
  themeTabs,
}: CustomizationDialogProps) {
  const resolved = resolveOptions(type, game)
  const options = optionsOverride ?? resolved
  const showPreview = type !== "token"
  const isTheme = type === "theme"
  const isDeck = type === "deck"
  const [open, setOpen] = React.useState(false)
  const [localSelectedId, setLocalSelectedId] = React.useState<string | undefined>(selectedId)
  const [isBuying, setIsBuying] = React.useState(false)
  const isMobile = useIsMobile()

  // Tabbed theme picker (e.g. Our themes / Custom themes): active tab and per-tab options cache (lazy load).
  const [activeThemeTab, setActiveThemeTab] = React.useState<string>(() => themeTabs?.[0]?.key ?? "")
  const [tabOptionsCache, setTabOptionsCache] = React.useState<Record<string, CustomizationOption[] | "loading">>({})

  const getCachedTabOptions = React.useCallback((key: string): CustomizationOption[] => {
    const cached = tabOptionsCache[key]
    if (!cached || cached === "loading") return []
    return cached
  }, [tabOptionsCache])

  const previewOptions: CustomizationOption[] =
    themeTabs && themeTabs.length > 0
      ? themeTabs.flatMap((t) => getCachedTabOptions(t.key))
      : options

  const requestedTabsRef = React.useRef<Set<string>>(new Set())
  const loadTabOptions = React.useCallback((key: string) => {
    const tab = themeTabs?.find((t) => t.key === key)
    if (!tab || requestedTabsRef.current.has(key)) return
    requestedTabsRef.current.add(key)
    setTabOptionsCache((prev) => ({ ...prev, [key]: "loading" }))
    Promise.resolve(tab.getOptions())
      .then((opts) => setTabOptionsCache((prev) => ({ ...prev, [key]: opts })))
      .catch(() => setTabOptionsCache((prev) => ({ ...prev, [key]: [] })))
  }, [themeTabs])

  React.useEffect(() => {
    if (!themeTabs?.length) return
    if (open) {
      setActiveThemeTab(themeTabs[0].key)
      const first = themeTabs[0]
      const result = first.getOptions()
      if (Array.isArray(result)) {
        setTabOptionsCache((prev) => ({ ...prev, [first.key]: result }))
        requestedTabsRef.current.add(first.key)
      }
    }
  }, [open, themeTabs])

  React.useEffect(() => {
    if (!themeTabs?.length || !open) return
    loadTabOptions(activeThemeTab)
  }, [themeTabs, open, activeThemeTab, loadTabOptions])

  const isSelectionOwned =
    !ownedIds ||
    ownedIds.length === 0 ||
    (!!localSelectedId && ownedIds.includes(localSelectedId))

  const productTypeForPrice: "ludo" | "uno" | "monopoly" | "token" | null =
    type === "token"
      ? "token"
      : type === "theme" && game === "ludo"
        ? "ludo"
        : type === "theme" && game === "monopoly"
          ? "monopoly"
          : type === "deck" && game === "uno"
            ? "uno"
            : null
  const selectionPrice =
    localSelectedId && productTypeForPrice ? getProductPrice(localSelectedId, productTypeForPrice) : null
  const showPrice = !isSelectionOwned && selectionPrice != null
  const effectiveBalance = balance ?? 0
  const showInsufficientBalance = showPrice && selectionPrice != null && effectiveBalance < selectionPrice

  React.useEffect(() => {
    setLocalSelectedId(selectedId)
  }, [selectedId])

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      setOpen(next)
      if (next && onBuy) onOpen?.()
    },
    [onBuy, onOpen]
  )

  const handleOptionClick = React.useCallback(
    (id: string, isOwned: boolean) => {
      setLocalSelectedId(id)
      if (isOwned) onSelect?.(id)
    },
    [onSelect]
  )

  const handleConfirmSelect = React.useCallback(() => {
    if (localSelectedId && isSelectionOwned) onSelect?.(localSelectedId)
    setOpen(false)
  }, [localSelectedId, isSelectionOwned, onSelect])

  const handleBuyClick = React.useCallback(async () => {
    if (!localSelectedId || !onBuy) return
    setIsBuying(true)
    try {
      await onBuy(localSelectedId)
      setOpen(false)
    } finally {
      setIsBuying(false)
    }
  }, [localSelectedId, onBuy])

  const displayLabel = triggerLabel ?? "Customize"
  const displayText = triggerText ?? title
  const displayImage = triggerImage ?? "/themes/hearts_thumbnail.webp"

  const triggerElement = trigger ?? (
    <TriggerCard
      displayLabel={displayLabel}
      displayText={displayText}
      displayImage={displayImage}
      cardSize={cardSize}
      selectedId={localSelectedId}
      renderTriggerImage={renderTriggerImage}
    />
  )

  const previewSection = showPreview && (
    <PreviewSection
      options={previewOptions}
      selectedId={localSelectedId}
      renderPreviewOverlay={renderPreviewOverlay}
      renderPreview={renderPreview}
      renderFullscreenPreview={renderFullscreenPreview}
      balance={onBuy ? balance : undefined}
    />
  )

  const footerContent = (
    <CustomizationFooter
      footer={footer}
      showPurchaseFlow={!!(ownedIds && onBuy)}
      isSelectionOwned={isSelectionOwned}
      onConfirmSelect={handleConfirmSelect}
      onBuy={handleBuyClick}
      isBuying={isBuying}
      showInsufficientBalance={!!showInsufficientBalance}
      selectionPrice={selectionPrice}
      effectiveBalance={effectiveBalance}
      showPrice={!!showPrice}
      onCancel={() => setOpen(false)}
      layout={isMobile ? "stack" : "row"}
    />
  )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={handleOpenChange}>
        <DrawerTrigger asChild>{triggerElement}</DrawerTrigger>
            <DrawerContent
              className={cn(
                "flex flex-col",
                isTheme &&
                  "h-[100dvh] max-h-[100dvh] rounded-none data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-[100dvh] data-[vaul-drawer-direction=bottom]:rounded-none"
              )}
            >
          <div className="mx-auto w-full max-w-sm flex-1 flex flex-col min-h-0">
            <DrawerHeader className="text-left flex-none pb-2">
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription className="line-clamp-1">{description}</DrawerDescription>
            </DrawerHeader>

            {showPreview && (
              <div
                className={cn(
                  "px-4 pb-3 flex-none overflow-hidden",
                  isTheme && renderPreview
                    ? "flex justify-center"
                    : isTheme
                      ? "flex justify-center max-h-[120px]"
                      : "",
                  // For mobile deck drawer (UNO deck chooser), keep preview compact
                  isDeck && "max-h-[30vh] flex items-center justify-center"
                )}
              >
                {isTheme && !renderPreview ? (
                  <div className="max-w-[120px] max-h-[120px]">{previewSection}</div>
                ) : (
                  previewSection
                )}
              </div>
            )}

            {themeTabs && themeTabs.length > 0 ? (
              <Tabs value={activeThemeTab} onValueChange={setActiveThemeTab} className="flex-1 flex flex-col min-h-0 px-4">
                <div className="flex-none pb-2">
                  <TabsList className="w-full grid" style={{ gridTemplateColumns: `repeat(${themeTabs.length}, 1fr)` }}>
                    {themeTabs.map((t) => (
                      <TabsTrigger key={t.key} value={t.key} className="text-xs sm:text-sm">
                        {t.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
                <div className={cn("flex-1 overflow-y-auto pb-4 min-h-0", isTheme ? "min-h-[140px]" : "min-h-0")}>
                  {themeTabs.map((t) => (
                    <TabsContent key={t.key} value={t.key} className="mt-0 flex-1 outline-none data-[state=inactive]:hidden">
                      {tabOptionsCache[t.key] === "loading" ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
                        </div>
                      ) : (
                        <CustomizationContent
                            options={getCachedTabOptions(t.key)}
                            selectedId={localSelectedId}
                            onOptionClick={handleOptionClick}
                            renderOptionThumbnail={renderOptionThumbnail}
                            ownedIds={ownedIds}
                            freeIds={freeIds}
                          />
                      )}
                    </TabsContent>
                  ))}
                </div>
              </Tabs>
            ) : (
              <>
                <div className="px-4 flex-none pb-2">
                  <div className="text-sm font-medium text-muted-foreground">Available Options</div>
                </div>
                <div className={cn("flex-1 overflow-y-auto px-4 pb-4", isTheme ? "min-h-[140px]" : "min-h-0")}>
                  <CustomizationContent
                    options={options}
                    selectedId={localSelectedId}
                    onOptionClick={handleOptionClick}
                    renderOptionThumbnail={renderOptionThumbnail}
                    ownedIds={ownedIds}
                    freeIds={freeIds}
                  />
                  {extraContent && <div className="mt-4">{extraContent}</div>}
                </div>
              </>
            )}
            {extraContent && !themeTabs?.length && <div className="px-4">{extraContent}</div>}

            <DrawerFooter className="flex-none pt-2 border-t bg-background/95 backdrop-blur-sm pb-8">
              {footerContent}
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <div className="mx-auto">
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{triggerElement}</DialogTrigger>
        <DialogContent className="sm:max-w-[950px] p-0 overflow-hidden gap-0">
          <div className="flex flex-col h-[600px]">
            <DialogHeader className="p-6 pb-4 border-b">
              <DialogTitle className="text-xl">{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>

            <div className="flex flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar flex flex-col min-h-0">
                {themeTabs && themeTabs.length > 0 ? (
                  <Tabs value={activeThemeTab} onValueChange={setActiveThemeTab} className="flex flex-col flex-1 min-h-0">
                    <TabsList className="w-full max-w-sm grid mb-4" style={{ gridTemplateColumns: `repeat(${themeTabs.length}, 1fr)` }}>
                      {themeTabs.map((t) => (
                        <TabsTrigger key={t.key} value={t.key}>
                          {t.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {themeTabs.map((t) => (
                      <TabsContent key={t.key} value={t.key} className="mt-0 flex-1 outline-none data-[state=inactive]:hidden min-h-0">
                        {tabOptionsCache[t.key] === "loading" ? (
                          <div className="flex items-center justify-center py-16">
                            <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
                          </div>
                        ) : (
                          <CustomizationContent
                            options={getCachedTabOptions(t.key)}
                            selectedId={localSelectedId}
                            onOptionClick={handleOptionClick}
                            renderOptionThumbnail={renderOptionThumbnail}
                            ownedIds={ownedIds}
                            freeIds={freeIds}
                          />
                        )}
                      </TabsContent>
                    ))}
                  </Tabs>
                ) : (
                  <>
                    <CustomizationContent
                      options={options}
                      selectedId={localSelectedId}
                      onOptionClick={handleOptionClick}
                      renderOptionThumbnail={renderOptionThumbnail}
                      ownedIds={ownedIds}
                      freeIds={freeIds}
                    />
                    {extraContent && (
                      <div className="mt-6 border-t pt-6">
                        {extraContent}
                      </div>
                    )}
                  </>
                )}
              </div>
              {showPreview && (
                <div className="w-[300px] bg-muted/10 border-l p-6 flex flex-col gap-4">
                  <div className="font-semibold text-sm text-muted-foreground">Preview</div>
                  {previewSection}
                </div>
              )}
            </div>

            <DialogFooter className="p-6 pt-4 border-t bg-muted/5">{footerContent}</DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
