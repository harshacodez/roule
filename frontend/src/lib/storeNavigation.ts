import history from '@/history'

export const STORE_ROUTE_LOADING = 'roule:store-route-loading'
export const STORE_ROUTE_READY = 'roule:store-route-ready'

let storeNavInFlight = false

/** Prefetch the Store page chunk (call from mount / hover). */
export function prefetchStorePage(): void {
  void import('@/pages/Store')
}

/**
 * Go to /store with a full-screen loading overlay until the lazy chunk resolves.
 * Prevents double-taps while navigation is in flight.
 * @returns false if a navigation is already in progress.
 */
export function navigateToStore(): boolean {
  if (storeNavInFlight) return false
  storeNavInFlight = true
  window.dispatchEvent(new Event(STORE_ROUTE_LOADING))
  void import('@/pages/Store')
    .catch(() => {})
    .finally(() => {
      queueMicrotask(() => {
        window.dispatchEvent(new Event(STORE_ROUTE_READY))
        storeNavInFlight = false
      })
    })
  history.push('/store')
  return true
}
