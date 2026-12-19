/**
 * Game slug mappings for frontend display vs backend API.
 * Backend expects: monopoly, uno, ludo
 * URLs and user-facing text use: tycoon, crazy-8s, ludo
 */

/** URL slug (in routes) -> API slug (sent to backend) */
export const URL_SLUG_TO_API: Record<string, string> = {
  tycoon: 'monopoly',
  'crazy-8s': 'uno',
  ludo: 'ludo',
  // Backward compat if old URLs exist
  monopoly: 'monopoly',
  uno: 'uno',
}

/** API slug (from backend) -> URL slug (for routes) */
export const API_SLUG_TO_URL: Record<string, string> = {
  monopoly: 'tycoon',
  uno: 'crazy-8s',
  ludo: 'ludo',
}

/** API slug -> Display name (user-facing) */
export const API_SLUG_TO_DISPLAY_NAME: Record<string, string> = {
  monopoly: 'Tycoon',
  uno: 'Crazy 8s',
  ludo: 'Ludo',
}

export function urlSlugToApiSlug(slug: string | undefined): string | undefined {
  if (!slug) return undefined
  const lower = slug.toLowerCase()
  return URL_SLUG_TO_API[lower] ?? (['monopoly', 'uno', 'ludo'].includes(lower) ? lower : slug)
}

export function apiSlugToUrlSlug(slug: string | undefined): string {
  if (!slug) return 'ludo'
  const lower = slug.toLowerCase()
  return API_SLUG_TO_URL[lower] ?? lower
}

export function apiSlugToDisplayName(slug: string | undefined): string {
  if (!slug) return 'Game'
  const lower = slug.toLowerCase()
  return API_SLUG_TO_DISPLAY_NAME[lower] ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Get display name from URL slug (e.g. tycoon -> Tycoon) */
export function urlSlugToDisplayName(slug: string | undefined): string {
  const api = urlSlugToApiSlug(slug)
  return apiSlugToDisplayName(api) ?? (slug?.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ?? 'Game')
}
