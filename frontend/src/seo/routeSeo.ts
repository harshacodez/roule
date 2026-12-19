/**
 * Central SEO config for all routes. Used by DocumentHead to set document.title and meta tags.
 */

const SITE_NAME = 'roule.io'
const BASE_DESCRIPTION = 'Play Monopoly-style Tycoon, Ludo and Uno-style Crazy 8s online free with friends. Instant browser multiplayer with no download and no signup.'
const BASE_KEYWORDS = 'play monopoly online, play ludo online, play uno online, monopoly online free, ludo online free, uno online free, no download games, no signup games, multiplayer board games online, browser board games, play with friends, free online games, roule.io'

/** URL game slug → SEO display name (always Tycoon / Crazy 8s / Ludo for branding) */
export function gameSlugToSeoName(slug: string): string {
  if (!slug) return 'Game'
  const s = slug.toLowerCase()
  if (s === 'tycoon' || s === 'monopoly') return 'Tycoon'
  if (s === 'crazy-8s' || s === 'uno') return 'Crazy 8s'
  if (s === 'ludo') return 'Ludo'
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Human-readable game name from URL slug (for in-app display; same as SEO name) */
export function gameSlugToTitle(slug: string): string {
  return gameSlugToSeoName(slug)
}

/**
 * SEO title and description for a game by URL slug.
 * - Tycoon: "Play Monopoly Alternative | Tycoon | roule.io"
 * - Crazy 8s: "Play Uno Alternative | Crazy 8s | roule.io"
 * - Ludo: "Play Ludo Online | roule.io"
 */
function getGameSeoTitle(slug: string): string {
  const s = slug?.toLowerCase() ?? ''
  const name = gameSlugToSeoName(slug)
  if (s === 'tycoon' || s === 'monopoly') return `Play Monopoly Alternative | ${name} | ${SITE_NAME}`
  if (s === 'crazy-8s' || s === 'uno') return `Play Uno Alternative | ${name} | ${SITE_NAME}`
  if (s === 'ludo') return `Play Ludo Online | ${SITE_NAME}`
  return `Play ${name} Online | ${SITE_NAME}`
}

function getGameSeoDescription(slug: string): string {
  const s = slug?.toLowerCase() ?? ''
  const name = gameSlugToSeoName(slug)
  if (s === 'tycoon' || s === 'monopoly') return `Play Tycoon online — a Monopoly alternative. Free multiplayer with friends in the browser. No download.`
  if (s === 'crazy-8s' || s === 'uno') return `Play Crazy 8s online — an Uno alternative. Free multiplayer card game with friends in the browser. No download.`
  if (s === 'ludo') return `Play Ludo online with friends. Free multiplayer in the browser. No download.`
  return `Play ${name} online with friends. Free multiplayer in the browser.`
}

function getGameSeoKeywords(slug: string): string {
  const s = slug?.toLowerCase() ?? ''
  const name = gameSlugToSeoName(slug).toLowerCase()
  if (s === 'tycoon' || s === 'monopoly') return `monopoly alternative, tycoon, play tycoon online, board game, multiplayer, ${BASE_KEYWORDS}`
  if (s === 'crazy-8s' || s === 'uno') return `uno alternative, crazy 8s, play crazy 8s online, card game, multiplayer, ${BASE_KEYWORDS}`
  if (s === 'ludo') return `ludo, play ludo online, board game, multiplayer, ${BASE_KEYWORDS}`
  return `${name}, play online, multiplayer, ${BASE_KEYWORDS}`
}

export interface RouteSeo {
  title: string
  description: string
  keywords: string
}

export type RouteSeoResolver = (params: Record<string, string | undefined>) => RouteSeo

/** Default SEO when no route matches (home-style) */
export const DEFAULT_SEO: RouteSeo = {
  title: `Play Monopoly, Ludo & Uno Online Free - No Download, No Signup | ${SITE_NAME}`,
  description: BASE_DESCRIPTION,
  keywords: BASE_KEYWORDS,
}

/** Route path pattern → SEO config or resolver for dynamic params */
export const ROUTE_SEO: Array<{
  pattern: RegExp
  seo: RouteSeo | RouteSeoResolver
}> = [
  {
    pattern: /^\/$/,
    seo: {
      title: `Play Monopoly, Ludo & Uno Online Free - No Download, No Signup | ${SITE_NAME}`,
      description: 'Play Monopoly-style Tycoon, Ludo and Uno-style Crazy 8s online free with friends in your browser. No download, no signup.',
      keywords: BASE_KEYWORDS,
    },
  },
  {
    pattern: /^\/play-monopoly-online$/,
    seo: {
      title: `Play Monopoly Online Free - No Download, No Signup | ${SITE_NAME}`,
      description: 'Play Monopoly-style Tycoon online free with friends. Instant browser multiplayer game with no download and no signup on roule.io.',
      keywords: `play monopoly online, monopoly online free, monopoly game online with friends, no download monopoly game, no signup monopoly game, tycoon game, ${BASE_KEYWORDS}`,
    },
  },
  {
    pattern: /^\/play-ludo-online$/,
    seo: {
      title: `Play Ludo Online Free - No Download, No Signup | ${SITE_NAME}`,
      description: 'Play Ludo online free with friends in your browser. Join instantly with no download and no signup on roule.io.',
      keywords: `play ludo online, ludo online free, ludo game online with friends, no download ludo game, no signup ludo game, ${BASE_KEYWORDS}`,
    },
  },
  {
    pattern: /^\/play-uno-online$/,
    seo: {
      title: `Play Uno Online Free - No Download, No Signup | ${SITE_NAME}`,
      description: 'Play Uno-style Crazy 8s online free with friends. Instant browser card game with no download and no signup on roule.io.',
      keywords: `play uno online, uno online free, uno game online with friends, no download uno game, no signup uno game, crazy 8s online, ${BASE_KEYWORDS}`,
    },
  },
  {
    pattern: /^\/no-download-no-signup-games$/,
    seo: {
      title: `No Download No Signup Games - Play Instantly | ${SITE_NAME}`,
      description: 'Play instant multiplayer games in your browser with no download and no signup. Monopoly-style Tycoon, Ludo, and Uno-style Crazy 8s on roule.io.',
      keywords: `no download no signup games, instant browser games, play games without downloading, no registration games, ${BASE_KEYWORDS}`,
    },
  },
  {
    pattern: /^\/game\/([^/]+)\/([^/]+)$/,
    seo: (params) => {
      const gameSlug = params.gamename ?? ''
      return {
        title: getGameSeoTitle(gameSlug),
        description: getGameSeoDescription(gameSlug),
        keywords: getGameSeoKeywords(gameSlug),
      }
    },
  },
  {
    pattern: /^\/start\/([^/]+)\/([^/]+)$/,
    seo: (params) => {
      const gameSlug = params.gameSlug ?? ''
      const name = gameSlugToSeoName(gameSlug)
      return {
        title: `Start ${name} Game | ${SITE_NAME}`,
        description: `Set up your ${name} game — invite friends, choose options, and start playing.`,
        keywords: getGameSeoKeywords(gameSlug),
      }
    },
  },
  {
    pattern: /^\/result\/([^/]+)\/([^/]+)$/,
    seo: (params) => {
      const gameSlug = params.gameSlug ?? ''
      const name = gameSlugToSeoName(gameSlug)
      return {
        title: `${name} Game Results | ${SITE_NAME}`,
        description: `View your ${name} game results and see who won.`,
        keywords: `game results, ${name.toLowerCase()}, scores, ${BASE_KEYWORDS}`,
      }
    },
  },
  { pattern: /^\/login$/, seo: { title: `Log In | ${SITE_NAME}`, description: 'Log in to play Tycoon, Ludo & Crazy 8s with friends. Free multiplayer board games on roule.io.', keywords: 'login, sign in, roule.io, play monopoly online, play ludo online' } },
  { pattern: /^\/register$/, seo: { title: `Sign Up | ${SITE_NAME}`, description: 'Sign up free to play Tycoon, Ludo & Crazy 8s online with friends. No download.', keywords: 'sign up, register, free account, board games online, roule.io' } },
  { pattern: /^\/profile$/, seo: { title: `My Profile | ${SITE_NAME}`, description: 'Manage your roule.io profile and game history.', keywords: 'profile, account, roule.io' } },
  {
    pattern: /^\/board-creator\/[^/]+$/,
    seo: { title: `Board Creator | ${SITE_NAME}`, description: 'Create and customize your own Ludo board for roule.io. Play with friends online.', keywords: 'board creator, custom board, ludo, board games' },
  },
  {
    pattern: /^\/my-boards$/,
    seo: { title: `My Boards | ${SITE_NAME}`, description: 'View and manage your custom Ludo boards. Create boards and play with friends on roule.io.', keywords: 'my boards, custom boards, ludo, board games, roule.io' },
  },
  {
    pattern: /^\/crazy-8s-deck$/,
    seo: { title: `Crazy 8s Deck Creator | ${SITE_NAME}`, description: 'Customize your Crazy 8s card deck and play with friends online. Uno alternative.', keywords: 'crazy 8s, deck creator, uno alternative, card game, roule.io' },
  },
  {
    pattern: /^\/store$/,
    seo: { title: `Store | ${SITE_NAME}`, description: 'Dice, themes, and customizations for Tycoon, Ludo, and Crazy 8s. Unlock new looks on roule.io.', keywords: 'store, dice, themes, tycoon, ludo, crazy 8s, customization, board games' },
  },
  { pattern: /^\/checkout$/, seo: { title: `Checkout | ${SITE_NAME}`, description: 'Complete your purchase in the roule.io store.', keywords: 'checkout, purchase, store' } },
  { pattern: /^\/cancel$/, seo: { title: `Order Cancelled | ${SITE_NAME}`, description: 'Your order was cancelled.', keywords: 'cancel, order' } },
  { pattern: /^\/success$/, seo: { title: `Order Successful | ${SITE_NAME}`, description: 'Thank you for your purchase. Your items are now available.', keywords: 'success, order complete, thank you' } },
  { pattern: /^\/error$/, seo: { title: `Something Went Wrong | ${SITE_NAME}`, description: 'An error occurred. Please try again or return to roule.io.', keywords: 'error, oops' } },
  { pattern: /^\/terms$/, seo: { title: `Terms of Service | ${SITE_NAME}`, description: 'Terms of Service for roule.io — play Tycoon, Ludo, and Crazy 8s online.', keywords: 'terms of service, legal, roule.io' } },
  { pattern: /^\/privacy$/, seo: { title: `Privacy Policy | ${SITE_NAME}`, description: 'Privacy Policy for roule.io. How we handle your data.', keywords: 'privacy policy, legal, data, roule.io' } },
  {
    pattern: /^\/bug-report$/,
    seo: {
      title: `Report a Bug | ${SITE_NAME}`,
      description: 'Report bugs or issues on roule.io. Help us improve Tycoon, Ludo, and Crazy 8s.',
      keywords: 'bug report, feedback, support, roule.io',
    },
  },
  /* Dev-only routes (/tester, /monopoly-themes, /dev/game-simulator) are not in production — no SEO entries; they fall through to 404. */
  { pattern: /.*/, seo: { title: `Page Not Found | ${SITE_NAME}`, description: 'The page you are looking for does not exist.', keywords: '404, not found' } },
]

function matchParams(pathname: string): Record<string, string | undefined> {
  let m = pathname.match(/^\/game\/([^/]+)\/([^/]+)$/)
  if (m) return { gamename: m[1], gameid: m[2] }
  m = pathname.match(/^\/start\/([^/]+)\/([^/]+)$/)
  if (m) return { gameSlug: m[1], gameId: m[2] }
  m = pathname.match(/^\/result\/([^/]+)\/([^/]+)$/)
  if (m) return { gameSlug: m[1], gameId: m[2] }
  return {}
}

export function getSeoForPath(pathname: string): RouteSeo {
  for (const { pattern, seo } of ROUTE_SEO) {
    if (pattern.test(pathname)) {
      const params = matchParams(pathname)
      return typeof seo === 'function' ? seo(params) : seo
    }
  }
  return DEFAULT_SEO
}
