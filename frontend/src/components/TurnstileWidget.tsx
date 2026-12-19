import { Turnstile } from '@marsidev/react-turnstile'
import { TURNSTILE_SITE_KEY } from '../constants'

type TurnstileWidgetProps = {
  onSuccess: (token: string) => void
  onError: () => void
  onExpire: () => void
}

/**
 * Isolated so TurnstileGate can lazy-load this (and the Turnstile script) only when the gate is shown.
 * Keeps @marsidev/react-turnstile and Cloudflare off the critical path.
 */
export default function TurnstileWidget({ onSuccess, onError, onExpire }: TurnstileWidgetProps) {
  return (
    <Turnstile
      siteKey={TURNSTILE_SITE_KEY}
      onSuccess={onSuccess}
      onError={onError}
      onExpire={onExpire}
      options={{
        theme: 'dark',
        size: 'normal',
      }}
    />
  )
}
