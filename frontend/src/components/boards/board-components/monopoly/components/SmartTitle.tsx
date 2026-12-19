import { memo, useMemo } from 'react'
import type { CardDimensionsProps } from '../types'

export interface SmartTitleProps extends CardDimensionsProps {
  name: string
  /**
   * Pixel height of the card (or title stack). Drives large vertical type.
   * When omitted, estimated as ~2.2× card width (typical property tile).
   */
  cardHeight?: number
  /** Theme id for optional text styling (e.g. ancient). */
  themeId?: string
}

// Smart fit — prefers tall type + scaleX squeeze for long lines (matches classic board look).
const MIN_FONT_SIZE_DESKTOP = 9
const MIN_FONT_SIZE_MOBILE = 5
const TITLE_HEIGHT_RATIO = 0.45
const CHAR_W = 0.42

export const SmartTitle = memo(
  ({ name, cardWidth, cardHeight: cardHeightProp, themeId }: SmartTitleProps) => {
    const layout = useMemo(() => {
      const trimmed = name.trim()
      const cardHeight = cardHeightProp ?? Math.max(24, cardWidth * 2.2)
      const isMobile = cardWidth <= 45
      const actualMinFontSize = isMobile ? MIN_FONT_SIZE_MOBILE : MIN_FONT_SIZE_DESKTOP
      const lineH = isMobile ? 0.95 : 0.9

      if (!trimmed) {
        return {
          fontSize: actualMinFontSize,
          scaleX: 1,
          isSingle: true,
          lineH,
        }
      }

      const pad = isMobile ? 2 : 4
      const available = Math.max(1, cardWidth - pad)

      const words = trimmed.split(/\s+/).filter(Boolean)
      const isSingle = words.length <= 1
      if (isSingle) {
        const word = words[0] ?? ''
        const maxByHeight = Math.min(
          cardHeight * 0.18,
          (cardHeight * TITLE_HEIGHT_RATIO) / lineH,
        )
        const idealSize = Math.max(actualMinFontSize, maxByHeight)
        const textWidth = Math.max(1, word.length) * CHAR_W * idealSize
        const sx = textWidth > available ? available / textWidth : 1
        return {
          fontSize: idealSize,
          scaleX: sx,
          isSingle: true,
          lineH,
        }
      }

      const longestWord = words.reduce((a, b) => (a.length > b.length ? a : b), '')

      const maxForLongest = available / Math.max(1, longestWord.length * CHAR_W)
      const maxByHeight = cardHeight * 0.22
      const maxReasonable = cardWidth * 0.32
      let size = Math.min(maxForLongest, maxByHeight, maxReasonable)
      size = Math.max(actualMinFontSize, size)

      const countLines = (s: number) => {
        const cpl = Math.floor(available / (s * CHAR_W))
        if (cpl <= 0) return words.length
        let lines = 1
        let cur = 0
        for (const w of words) {
          if (cur === 0) {
            cur = w.length
          } else if (cur + 1 + w.length <= cpl) {
            cur += 1 + w.length
          } else {
            lines++
            cur = w.length
          }
        }
        return lines
      }

      const availH = cardHeight * TITLE_HEIGHT_RATIO
      for (let s = size; s >= actualMinFontSize; s -= 0.5) {
        const lines = countLines(s)
        if (lines * s * lineH <= availH) {
          size = s
          break
        }
        size = s
      }

      const longestW = longestWord.length * CHAR_W * size
      const sx = longestW > available ? available / longestW : 1

      return {
        fontSize: Math.max(actualMinFontSize, size),
        scaleX: sx,
        isSingle: false,
        lineH,
      }
    }, [name, cardWidth, cardHeightProp])

    const { fontSize, scaleX, isSingle, lineH } = layout

    return (
      <div className="w-full flex justify-center items-center overflow-visible">
        <span
          className="saira font-semibold text-center text-foreground/90 select-none"
          style={{
            display: 'inline-block',
            fontSize: `${fontSize}px`,
            lineHeight: lineH,
            whiteSpace: isSingle ? 'nowrap' : 'normal',
            wordBreak: 'keep-all',
            overflowWrap: 'normal',
            width: scaleX < 1 ? `${(100 / scaleX).toFixed(2)}%` : '100%',
            flexShrink: 0,
            maxWidth: 'none',
            transform: scaleX < 1 ? `scaleX(${scaleX.toFixed(3)})` : undefined,
            transformOrigin: 'center',
            color: themeId === 'ancient' ? 'rgba(255, 245, 220, 0.96)' : undefined,
            textShadow:
              themeId === 'ancient'
                ? '0 2px 10px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)'
                : undefined,
          }}
        >
          {name}
        </span>
      </div>
    )
  },
)

SmartTitle.displayName = 'SmartTitle'
