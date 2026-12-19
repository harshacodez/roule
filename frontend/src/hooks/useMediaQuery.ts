import { useState, useEffect } from 'react'

/**
 * Match react-responsive style API: useMediaQuery({ maxWidth: 767 }) etc.
 * Uses native window.matchMedia for minimal bundle impact.
 */
export function useMediaQuery(query: { minWidth?: number; maxWidth?: number }): boolean {
  const { minWidth, maxWidth } = query
  const mediaQuery =
    minWidth != null && maxWidth != null
      ? `(min-width: ${minWidth}px) and (max-width: ${maxWidth}px)`
      : minWidth != null
        ? `(min-width: ${minWidth}px)`
        : maxWidth != null
          ? `(max-width: ${maxWidth}px)`
          : '(min-width: 0px)'

  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(mediaQuery).matches : false
  )

  useEffect(() => {
    const mql = window.matchMedia(mediaQuery)
    const handler = () => setMatches(mql.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [mediaQuery])

  return matches
}
