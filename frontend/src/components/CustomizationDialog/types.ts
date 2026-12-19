import * as React from "react"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CustomizationCategory = "dice" | "token" | "theme" | "deck"
export type GameType = "ludo" | "monopoly" | "uno"

export type CustomizationOption = {
  id: string
  title: string
  description: string
  thumbnail?: string
  previewMedia?: string
  mediaType: "image" | "video" | "none"
  /** When true, option is a custom board (no thumbnail; show title-only card). */
  isCustomBoard?: boolean
}

export interface CustomizationDialogProps {
  /** Which category this dialog is for */
  type: CustomizationCategory
  /** Which game the options belong to (used for theme/deck resolution) */
  game?: GameType
  title: string
  /** Dialog / Drawer description */
  description: React.ReactNode
  /** Currently selected option id */
  selectedId?: string
  /** Callback when an option is selected */
  onSelect?: (optionId: string) => void
  /** Image shown on the trigger card */
  triggerImage?: string
  /** Small label above the main trigger text */
  triggerLabel?: string
  /** Main text on the trigger card */
  triggerText?: string
  /** Custom trigger element */
  trigger?: React.ReactNode
  /** Custom footer content */
  footer?: React.ReactNode
  /** Extra content to render below options (e.g. color pickers) */
  extraContent?: React.ReactNode
  /** Function to render an overlay on top of the preview (e.g. Buy Now badge) */
  renderPreviewOverlay?: (selectedId: string) => React.ReactNode
  /** Function to completely replace the default preview content (e.g. render a live board) */
  renderPreview?: (selectedId: string) => React.ReactNode
  /** When set, a "Preview" button is shown that opens a fullscreen modal with this content (e.g. rendered Monopoly board) */
  renderFullscreenPreview?: (selectedId: string) => React.ReactNode
  /** Function to render a custom thumbnail for an option */
  renderOptionThumbnail?: (option: CustomizationOption) => React.ReactNode
  /** Function to render a custom image/content in the trigger card instead of the default image */
  renderTriggerImage?: (selectedId?: string) => React.ReactNode
  /** Size of the trigger card: 'sm' = 120×140, 'md' = 160×180 (default), 'fill' = w-full h-[130px] */
  cardSize?: "sm" | "md" | "fill"
  /** Option IDs the user owns (free + purchased). If not set, all options are selectable. */
  ownedIds?: string[]
  /** Option IDs that are always free (never need purchasing). Used to visually split grid into Free / Premium groups. */
  freeIds?: string[]
  /** When user taps a locked option, call with option id so parent can open purchase flow. Can be async. */
  onBuy?: (optionId: string) => void | Promise<void>
  /** User's coin balance for display when buying. */
  balance?: number | null
  /** Called when dialog opens — use to refetch balance. */
  onOpen?: () => void
  /** Override options (e.g. built-in + custom boards for monopoly). When set, used instead of resolveOptions(type, game). */
  options?: CustomizationOption[]
  /**
   * When set, the dialog shows two tabs (e.g. "Our themes" / "Custom themes"). Options for each tab are resolved by getOptions.
   * Custom tab options are loaded only when the user switches to that tab (lazy).
   */
  themeTabs?: Array<{
    key: string
    label: string
    getOptions: () => CustomizationOption[] | Promise<CustomizationOption[]>
  }>
}
