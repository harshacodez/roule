import { useLayoutEffect, useRef, useState } from 'react'

/**
 * Hook to track card dimensions via ResizeObserver
 * Returns both width and height
 */
export function useCardDimensions(
  cardRef: React.RefObject<HTMLDivElement | null>,
  enabled = true,
) {
  // Non-zero defaults avoid 0 -> measured render waterfalls in contexts where
  // the caller still relies on ResizeObserver measurements (e.g. board creator).
  const [dimensions, setDimensions] = useState({ width: 60, height: 80 })
  const rafIdRef = useRef<number | null>(null)
  const latestSizeRef = useRef({ width: 60, height: 80 })

  useLayoutEffect(() => {
    if (!enabled) return
    const currentRef = cardRef.current
    if (!currentRef) return

    const updateDimensions = () => {
      // Use Math.round to avoid subpixel floating point jitter.
      const newWidth = Math.round(currentRef.offsetWidth)
      const newHeight = Math.round(currentRef.offsetHeight)

      // Coalesce multiple ResizeObserver notifications into a single state update per frame.
      if (latestSizeRef.current.width === newWidth && latestSizeRef.current.height === newHeight) return
      latestSizeRef.current = { width: newWidth, height: newHeight }

      if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null
        const { width: w, height: h } = latestSizeRef.current
        setDimensions((prev) => {
          if (prev.width === w && prev.height === h) return prev
          return { width: w, height: h }
        })
      })
    }

    updateDimensions()
    const resizeObserver = new ResizeObserver(updateDimensions)
    resizeObserver.observe(currentRef)
    return () => resizeObserver.disconnect()
  }, [cardRef, enabled])

  return dimensions
}
