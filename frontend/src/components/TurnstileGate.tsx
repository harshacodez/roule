import { Loader2 } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { BACKEND_URL, ENV, TURNSTILE_SITE_KEY } from '../constants'

const TURNSTILE_VERIFIED_KEY = 'turnstile_verified'

// Lazy-load Turnstile widget so it (and Cloudflare script) are not on the critical path
const TurnstileWidget = lazy(() => import('./TurnstileWidget'))

function isLocalDevelopment(): boolean {
  if (import.meta.env.DEV) return true
  if (ENV === 'local') return true
  if (typeof window !== 'undefined') {
    const h = window.location.hostname
    return h === 'localhost' || h === '127.0.0.1' || h === ''
  }
  return false
}

type TurnstileGateProps = {
  children: React.ReactNode
}

/**
 * Renders the app immediately so LCP is app content; shows Turnstile in an overlay when needed.
 * On success, verifies token with backend and removes overlay. Skipped when: no site key, or local dev.
 */
export default function TurnstileGate({ children }: TurnstileGateProps) {
  const [verified, setVerified] = useState(() => {
    if (typeof window === 'undefined') return false
    return sessionStorage.getItem(TURNSTILE_VERIFIED_KEY) === '1'
  })
  const [error, setError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)

  const skipGate = !TURNSTILE_SITE_KEY || isLocalDevelopment()
  const hasBackend = !!BACKEND_URL

  const handleSuccess = async (token: string) => {
    setVerifying(true)
    setError(null)
    try {
      const res = await fetch(`${BACKEND_URL}/verify-turnstile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (res.status === 404) {
          setError('Verification endpoint not found. Ensure your API serves POST /verify-turnstile.')
        } else {
          setError(data?.error ?? 'Verification failed')
        }
        return
      }
      sessionStorage.setItem(TURNSTILE_VERIFIED_KEY, '1')
      setVerified(true)
    } catch (e) {
      setError('Network error')
    } finally {
      setVerifying(false)
    }
  }

  // Always render app first so it can paint and LCP is real content, not the gate
  const app = <>{children}</>

  if (skipGate) {
    return app
  }

  if (!hasBackend) {
    return (
      <>
        {app}
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-4 bg-background p-4 text-center">
          <p className="text-destructive font-medium">Turnstile verification unavailable</p>
          <p className="text-muted-foreground text-sm">
            Backend URL is not set. Set VITE_BACKEND_URL when building the frontend for production.
          </p>
          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem(TURNSTILE_VERIFIED_KEY, '1')
              setVerified(true)
            }}
            className="text-primary text-sm underline"
          >
            Continue anyway (dev fallback)
          </button>
        </div>
      </>
    )
  }

  if (verified) {
    return app
  }

  // Overlay on top of app so app is in DOM and can paint; LCP can be app content
  return (
    <>
      {app}
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/90 backdrop-blur-sm"
        aria-modal="true"
        role="dialog"
        aria-label="Verify you are human"
      >
        <div className="flex flex-col items-center gap-6 rounded-lg border border-border bg-card p-6 shadow-lg">
          <p className="text-muted-foreground text-sm">Verify you&apos;re human to continue</p>
          <Suspense
            fallback={
              <div className="flex h-[65px] w-[300px] items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            }
          >
            <TurnstileWidget
              onSuccess={handleSuccess}
              onError={() => setError('Verification failed. Try again.')}
              onExpire={() => setError('Verification expired. Please try again.')}
            />
          </Suspense>
          {verifying && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Verifying...</span>
            </div>
          )}
          {error && (
            <p className="text-destructive text-sm" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </>
  )
}
