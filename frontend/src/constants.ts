// Auto-detect secure protocol based on current page
const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:'

const upgradeToSecure = (url: string | undefined) => {
    if (!url || !isSecure) return url
    return url.replace(/^http:/, 'https:').replace(/^ws:/, 'wss:')
}

export const BACKEND_URL = upgradeToSecure(import.meta.env.VITE_BACKEND_URL)
export const PAYMENTS_URL = upgradeToSecure(import.meta.env.VITE_PAYMENTS_URL)
export const SOCKET_URL = upgradeToSecure(import.meta.env.VITE_SOCKET_URL)
export const POLAR_URL = import.meta.env.VITE_POLAR_URL
export const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL
export const ENV = import.meta.env.VITE_ENV ?? "local"
/** PayPal client ID for SDK (use sandbox ID for testing). Set VITE_PAYPAL_CLIENT_ID in .env */
export const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID ?? ""
/** Cloudflare Turnstile site key for captcha before app load. Set VITE_TURNSTILE_SITE_KEY in .env */
export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? ""