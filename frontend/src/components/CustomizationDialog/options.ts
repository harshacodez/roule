import type { CustomizationCategory, CustomizationOption, GameType } from "./types"

/** Tokens anyone can use. All other TOKEN_OPTIONS are premium (store / coins). */
export const FREE_TOKEN_IDS = ["pawn", "checker", "poker", "location-pin"] as const

// ---------------------------------------------------------------------------
// Pre-built option sets (convenience exports)
// ---------------------------------------------------------------------------

export const DICE_OPTIONS: CustomizationOption[] = [
  { id: "default", title: "Default", description: "The default dice", mediaType: "none" },
  { id: "hearts", title: "Hearts", description: "A heart-themed dice", mediaType: "none" },
  { id: "forest", title: "Forest", description: "A classic forest dice", mediaType: "none" },
  { id: "wood", title: "Wood", description: "A wooden dice", mediaType: "none" },
  { id: "lava", title: "Lava", description: "A lava dice", mediaType: "none" },
  { id: "cyberpunk", title: "Cyberpunk", description: "A cyberpunk dice", mediaType: "none" },
]

export const TOKEN_OPTIONS: CustomizationOption[] = [
  { id: "pawn", title: "Pawn", description: "Classic pawn piece", mediaType: "none" },
  { id: "checker", title: "Checker", description: "Flat checker piece", mediaType: "none" },
  { id: "poker", title: "Poker Chip", description: "Casino-style poker chip", mediaType: "none" },
  { id: "location-pin", title: "Location Pin", description: "Map-style location pin", mediaType: "none" },
  { id: "robot", title: "Robot", description: "Animated Ludo robot token", mediaType: "none" },
  { id: "star", title: "Star", description: "Friendly Zdog star token", mediaType: "none" },
  { id: "donut", title: "Donut", description: "Glazed donut token", mediaType: "none" },
  { id: "watermelon", title: "Watermelon", description: "Watermelon slice token", mediaType: "none" },
  { id: "rocket", title: "Rocket", description: "Zdog rocket token", mediaType: "none" },
  { id: "car", title: "Car", description: "Wind-up style Zdog car", mediaType: "none" },
  { id: "ship", title: "Ship", description: "Zdog cruiser token", mediaType: "none" },
  { id: "bee", title: "Bee", description: "Zdog bee token", mediaType: "none" },
  { id: "duck", title: "Duck", description: "Zdog duck token", mediaType: "none" },
]

// Ludo themes — preview videos in /themes/ludo/{id}_preview.mp4
export const LUDO_THEME_OPTIONS: CustomizationOption[] = [
  { id: "default", title: "Default", description: "The classic Ludo board", thumbnail: "/themes/ludo/default_thumbnail.webp", previewMedia: "/themes/ludo/default_preview.mp4", mediaType: "video" },
  { id: "sakura", title: "Sakura", description: "Cherry blossom theme", thumbnail: "/themes/ludo/sakura_thumbnail.webp", previewMedia: "/themes/ludo/sakura_preview.mp4", mediaType: "video" },
  { id: "space", title: "Space", description: "Cosmic space theme", thumbnail: "/themes/ludo/space_thumbnail.webp", previewMedia: "/themes/ludo/space_preview.mp4", mediaType: "video" },
  { id: "halloween", title: "Halloween", description: "Spooky Halloween theme", thumbnail: "/themes/ludo/halloween_thumbnail.webp", previewMedia: "/themes/ludo/halloween_preview.mp4", mediaType: "video" },
  { id: "candyland", title: "Candyland", description: "Sweet candy theme", thumbnail: "/themes/ludo/candyland_thumbnail.webp", previewMedia: "/themes/ludo/candyland_preview.mp4", mediaType: "video" },
  { id: "graffiti", title: "Graffiti", description: "Street art graffiti theme", thumbnail: "/themes/ludo/graffiti_thumbnail.webp", previewMedia: "/themes/ludo/graffiti_preview.mp4", mediaType: "video" },
  { id: "royal", title: "Royal", description: "Regal royal theme", thumbnail: "/themes/ludo/royal_thumbnail.webp", previewMedia: "/themes/ludo/royal_preview.mp4", mediaType: "video" },
  { id: "comic", title: "Comic", description: "Comic book style", thumbnail: "/themes/ludo/comic_thumbnail.webp", previewMedia: "/themes/ludo/comic_preview.mp4", mediaType: "video" },
]

// Monopoly/Tycoon themes — thumbnails = theme backgrounds; preview section = /themes/monopoly/previews/{id}_preview.png
// To add a new theme: backend data/monopolyThemeData.go, frontend data/monopolyThemes.ts, here, and optionally themes/*.ts
export const MONOPOLY_THEME_OPTIONS: CustomizationOption[] = [
  { id: "default", title: "Classic", description: "The classic Tycoon board", thumbnail: "/themes/monopoly/previews/default_thumbnail.webp", previewMedia: "/themes/monopoly/previews/default_preview.png", mediaType: "image" },
  { id: "ancient", title: "Ancient", description: "Ancient civilizations board", thumbnail: "/themes/monopoly/ancient_background.webp", previewMedia: "/themes/monopoly/previews/ancient_preview.png", mediaType: "image" },
  { id: "space", title: "Space", description: "Space theme", thumbnail: "/themes/monopoly/space_card_background.webp", previewMedia: "/themes/monopoly/previews/space_preview.png", mediaType: "image" },
  { id: "nature", title: "Nature", description: "Forests, rivers, wildlife — nature-inspired board", thumbnail: "/themes/monopoly/nature/nature_background.webp", previewMedia: "/themes/monopoly/previews/nature_preview.png", mediaType: "image" },
  { id: "asian", title: "Asian", description: "Asian cities — Dubai, Tokyo, Beijing, Seoul and more", thumbnail: "/themes/monopoly/asian_background.webp", previewMedia: "/themes/monopoly/previews/asian_preview.png", mediaType: "image" },
  { id: "european", title: "European", description: "Classic board with European-style center", thumbnail: "/themes/monopoly/european_background.webp", previewMedia: "/themes/monopoly/previews/european_preview.png", mediaType: "image" },
  { id: "american", title: "American", description: "Americas board — cities from North to South America", thumbnail: "/themes/monopoly/american_background.webp", previewMedia: "/themes/monopoly/previews/american_preview.png", mediaType: "image" },
  { id: "african", title: "African", description: "African cities — from Accra to Johannesburg", thumbnail: "/themes/monopoly/african_background.webp", previewMedia: "/themes/monopoly/previews/african_preview.png", mediaType: "image" },
]

export const UNO_DECK_OPTIONS: CustomizationOption[] = [
  { id: "classic", title: "Classic", description: "The original Crazy 8s deck", thumbnail: "/themes/uno/default_thumbnail.mp4", previewMedia: "/themes/uno/default_preview.mp4", mediaType: "video" },
  { id: "royal", title: "Royal", description: "Royal card style", thumbnail: "/themes/uno/royal_thumbnail.mp4", previewMedia: "/themes/uno/royal_preview.mp4", mediaType: "video" },
  { id: "neon", title: "Neon", description: "Glowing neon card style", thumbnail: "/themes/uno/neon_thumbnail.mp4", previewMedia: "/themes/uno/neon_preview.mp4", mediaType: "video" },
  { id: "minimal", title: "Minimalist", description: "Clean minimal card design", thumbnail: "/themes/uno/minimal_thumbnail.mp4", previewMedia: "/themes/uno/minimal_preview.mp4", mediaType: "video" },
  { id: "arcade", title: "Arcade", description: "Lost civilization / arcade style", thumbnail: "/themes/uno/arcade_thumbnail.mp4", previewMedia: "/themes/uno/arcade_preview.mp4", mediaType: "video" },
  { id: "folk", title: "Folk", description: "Earthy folk art style", thumbnail: "/themes/uno/folk_thumbnail.mp4", previewMedia: "/themes/uno/folk_preview.mp4", mediaType: "video" },
  { id: "casino", title: "Casino", description: "Vegas-style casino deck", thumbnail: "/themes/uno/casino_thumbnail.mp4", previewMedia: "/themes/uno/casino_preview.mp4", mediaType: "video" },
]

// ---------------------------------------------------------------------------
// Options lookup — resolves by type + game
// ---------------------------------------------------------------------------

const OPTIONS_MAP: Record<string, CustomizationOption[]> = {
  dice: DICE_OPTIONS,
  token: TOKEN_OPTIONS,
  "theme:ludo": LUDO_THEME_OPTIONS,
  "theme:monopoly": MONOPOLY_THEME_OPTIONS,
  theme: LUDO_THEME_OPTIONS,
  deck: UNO_DECK_OPTIONS,
  "deck:uno": UNO_DECK_OPTIONS,
}

export function resolveOptions(type: CustomizationCategory, game?: GameType): CustomizationOption[] {
  if (game) {
    const key = `${type}:${game}`
    if (OPTIONS_MAP[key]) return OPTIONS_MAP[key]
  }
  return OPTIONS_MAP[type] ?? []
}
