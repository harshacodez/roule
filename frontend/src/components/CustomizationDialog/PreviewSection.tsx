import * as React from "react"
import { cn } from "@/lib/utils"
import type { CustomizationOption } from "./types"
import { BalanceBadge } from "./BalanceBadge"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Maximize2 } from "lucide-react"

export function PreviewSection({
  options,
  selectedId,
  renderPreviewOverlay,
  renderPreview,
  renderFullscreenPreview,
  balance,
}: {
  options: CustomizationOption[]
  selectedId?: string
  renderPreviewOverlay?: (selectedId: string) => React.ReactNode
  renderPreview?: (selectedId: string) => React.ReactNode
  /** When set, shows a Preview button that opens fullscreen modal with rendered content (e.g. Monopoly board) */
  renderFullscreenPreview?: (selectedId: string) => React.ReactNode
  balance?: number | null
}) {
  const selectedOption = options.find((o) => o.id === selectedId) ?? options[0]
  const effectiveSelectedId = selectedOption?.id ?? selectedId
  const isLivePreview = !!renderPreview && !!effectiveSelectedId
  const hasMediaFullscreen =
    !!effectiveSelectedId &&
    !!selectedOption?.previewMedia &&
    (selectedOption.mediaType === "image" || selectedOption.mediaType === "video")
  const showFullscreenButton =
    (!!renderFullscreenPreview && !!effectiveSelectedId) || hasMediaFullscreen
  /** Only show "Preview board" when we have a board preview (ludo/monopoly); for dice/decks show "Preview". */
  const isBoardPreview = !!renderFullscreenPreview && !!effectiveSelectedId

  const [fullscreenOpen, setFullscreenOpen] = React.useState(false)

  return (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border bg-muted/30 shadow-sm shrink-0 transition-all duration-500 group",
          isLivePreview ? "aspect-square w-full sm:w-[280px]" : "aspect-square w-full sm:aspect-auto sm:h-full sm:w-[280px]"
        )}
      >
        {isLivePreview ? (
          renderPreview!(effectiveSelectedId!)
        ) : selectedOption?.mediaType === "image" && selectedOption.previewMedia ? (
          <img src={selectedOption.previewMedia} alt="Preview" className="w-full h-full object-contain" />
        ) : selectedOption?.mediaType === "video" && selectedOption.previewMedia ? (
          <video src={selectedOption.previewMedia} autoPlay loop muted playsInline className="w-full h-full object-cover pointer-events-none" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground/50">
            <div
              className={cn(
                "h-16 w-16 rounded-full border-4 border-dashed border-muted-foreground/30 flex items-center justify-center text-2xl font-bold transition-all duration-300",
                "bg-background/50 shadow-sm"
              )}
            >
              {selectedOption?.title?.[0] ?? "?"}
            </div>
            <span className="text-sm font-medium">{selectedOption?.title ?? "No selection"}</span>
          </div>
        )}

        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent transition-opacity duration-500 pointer-events-none",
            selectedId ? "opacity-100" : "opacity-50"
          )}
        />

        {renderPreviewOverlay && selectedOption?.id && (
          <div className="absolute inset-0 pointer-events-none">{renderPreviewOverlay(selectedOption.id)}</div>
        )}

        {showFullscreenButton && (
          <div className="absolute bottom-2 left-2 right-2 flex justify-center z-10">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="shadow-lg bg-background/95 hover:bg-background border backdrop-blur-sm gap-1.5"
              onClick={() => setFullscreenOpen(true)}
              aria-label={isBoardPreview ? "Preview board" : "Preview"}
            >
              <Maximize2 className="h-4 w-4" />
              {isBoardPreview ? "Preview board" : "Preview"}
            </Button>
          </div>
        )}

        {balance !== undefined && <BalanceBadge balance={balance ?? 0} />}
      </div>

      {showFullscreenButton && (
        <Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
          <DialogContent
            showCloseButton={true}
            className="max-w-[96vw] max-h-[96vh] w-full h-full sm:max-w-[90vw] sm:max-h-[90vh] bg-black border-0 p-0 gap-0 overflow-hidden rounded-xl shadow-2xl [&>button]:top-3 [&>button]:right-3 [&>button]:z-50 [&>button]:bg-white/10 [&>button]:hover:bg-white/20 [&>button]:text-white [&>button]:rounded-full [&>button]:p-2"
            onEscapeKeyDown={() => setFullscreenOpen(false)}
            onPointerDownOutside={(e) => e.target === e.currentTarget && setFullscreenOpen(false)}
          >
            <DialogTitle className="sr-only">Board preview</DialogTitle>
            <div className="absolute inset-0 flex items-center justify-center min-h-0 p-4">
              <div className="w-full h-full max-w-full max-h-full min-w-0 min-h-0 flex items-center justify-center">
                {renderFullscreenPreview?.(effectiveSelectedId!) ??
                  (selectedOption?.mediaType === "image" && selectedOption.previewMedia ? (
                    <img src={selectedOption.previewMedia} alt="Preview" className="max-w-full max-h-full object-contain" />
                  ) : selectedOption?.mediaType === "video" && selectedOption.previewMedia ? (
                    <video
                      src={selectedOption.previewMedia}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : null)}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
