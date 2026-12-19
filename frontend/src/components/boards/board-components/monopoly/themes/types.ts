/**
 * Monopoly board theme types.
 * Property cards, corner cards (GO, Vacation, Go to jail), and optional jail corner are themed.
 */

export interface MonopolyCardThemeStyle {
  /** CSS background (gradients, textures). Overrides default flag + noise when set. */
  getBackground?: (icon: string) => string | null
  /** Border radius in px or string (e.g. "6px"). */
  borderRadius?: string | number
  /** Border CSS (e.g. "1px solid rgba(255,255,255,0.1)"). */
  border?: string
  /** Box shadow. */
  boxShadow?: string
  /** Optional text color for card content. */
  textColor?: string
  /** Optional blend mode for background layers. */
  backgroundBlendMode?: string
}

export interface MonopolyCornerThemeStyle {
  /** CSS background for the corner card. */
  background: string
  /** Box shadow. */
  boxShadow?: string
  /** Border. */
  border?: string
  /** Optional overlay pattern (e.g. stars). */
  overlayPattern?: string
  /** Accent color for label text / icon. */
  labelColor?: string
  /** Optional image path override for this corner (GO, Vacation, Go to jail only; Jail is never themed). */
  imagePath?: string
  /** Optional solid color to patch bottom-right corner rendering gaps (e.g. ancient theme). */
  cornerVoidPatchColor?: string
}

export interface MonopolyThemeConfig {
  id: string
  name: string
  /** Style for property/street cards. */
  card: MonopolyCardThemeStyle
  /** Style for corner cards (GO, Vacation, Go to jail). */
  corner: MonopolyCornerThemeStyle
  /** Optional board-level styling (container, frame, center). */
  board?: MonopolyBoardThemeStyle
  /** Optional jail corner styling (space theme = brig/detention cell). When set, Jail corner uses this instead of default. */
  jail?: MonopolyJailThemeStyle
  /** Optional popover (card detail) styling. When set, CardDetailsPopover and its sections use these styles. */
  popover?: MonopolyPopoverThemeStyle
}

/** Card detail popover theme: container, header, section accents, buttons. */
export interface MonopolyPopoverThemeStyle {
  /** Popover content container */
  contentBackground?: string
  contentBorder?: string
  contentBorderRadius?: string
  contentBoxShadow?: string
  /** Header (card name + value) */
  headerBorderColor?: string
  titleColor?: string
  subtitleColor?: string
  valueColor?: string
  /** Border between sections */
  sectionBorderColor?: string
  /** Accent for airport/company/build cost/rent active/mortgage */
  accentColor?: string
  accentBg?: string
  /** Sell button / positive action */
  secondaryAccentColor?: string
  secondaryAccentBg?: string
  /** Demolish / destructive action */
  destructiveColor?: string
  destructiveBg?: string
  /** Rent grid: active cell when level matches */
  rentActiveBg?: string
  rentActiveText?: string
  rentInactiveBg?: string
  /** Muted text (labels, descriptions) */
  mutedColor?: string
}

/** Jail corner theme: background, label, and bar style (metal vs energy). */
export interface MonopolyJailThemeStyle {
  /** Background for the jail corner card. */
  background: string
  boxShadow?: string
  border?: string
  /** Inner frame border (optional). */
  innerBorder?: string
  /** "Jail" badge: background, color, border, boxShadow. */
  labelBackground?: string
  labelColor?: string
  labelBorder?: string
  labelBoxShadow?: string
  /** Bars overlay: 'metal' (default), 'energy' (glowing force-field), or 'ancient' (golden sandstone). */
  barsVariant?: 'metal' | 'energy' | 'ancient'
}

/** Board-level theme: container background, board frame, center cell. */
export interface MonopolyBoardThemeStyle {
  /** Background for the outer container (full viewport area around the board). */
  containerBackground?: string
  /** Border for the board square (e.g. glow). */
  boardBorder?: string
  /** Box shadow for the board square. */
  boardBoxShadow?: string
  /** Border radius for the board square (e.g. "12px"). */
  boardBorderRadius?: string
  /** Background for the center cell (dice/actions area). */
  centerBackground?: string
  /** Optional: render a custom background layer (e.g. stars, nebula). Set via theme id in board. */
  hasCustomBackgroundLayer?: boolean
}

export type MonopolyThemeId = 'default' | 'space' | 'ancient' | 'nature' | 'asian' | 'european' | 'american' | 'african'
