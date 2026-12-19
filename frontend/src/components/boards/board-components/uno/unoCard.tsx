import ColorGrid from '@/assets/ColorGrid'
import PlusFour from '@/assets/PlusFour'
import OcticonSkip16 from '@/assets/SkipIcon'
import UnoReverse from '@/assets/unoReverse'
import { useDragStore } from '@/stores/dragStore'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  classicColors,
  getClassicPatterns,
  getTheme,
  type BackgroundPattern,
  type ThemeName,
  type UnoColor,
  type IllustrationInfo,
} from './themes/front'

export interface UnoCardProps {
  color: UnoColor
  number: string
  backgroundStyle?: BackgroundPattern
  className?: string
  id?: string
  onDrop?: (card: UnoCardProps) => void
  onCardSelect?: (card: UnoCardProps) => void
  isDraggable?: boolean
  cardWidth?: number
  theme?: ThemeName
}

// Default CardNumber component for classic theme - UNCHANGED FROM ORIGINAL
const CardNumber = ({ 
  number, 
  numString, 
  textColor = 'white' 
}: { 
  number: string
  numString: string
  textColor?: string 
}) => {
  return (
    <>
      {number === '10' && (
        <div className="aspect-square h-full">
          <UnoReverse fillColor={textColor} />
        </div>
      )}

      {number === '14' && (
        <div className="aspect-square h-full">
          <OcticonSkip16 color={textColor} />
        </div>
      )}

      {/* +4: no fixed text-base so it inherits cornerFontSize and scales with card size */}
      {number === '13' && <span className="barriecito" style={{ color: textColor }}>+4</span>}

      {number === '11' && (
        <div className="h-full aspect-[0.5] rotate-45">
          <ColorGrid strokeWidth={0.5} />
        </div>
      )}

      {number !== '10' && number !== '11' && number !== '13' && number !== '14' && (
        <div className="relative" style={{ color: textColor }}>
          <span
            aria-hidden="true"
            className="absolute top-0 left-0"
            style={{
              color: 'black',
              transform: 'translate(1px, 1px)',
            }}
          >
            {numString}
          </span>
          <span className="relative">{numString}</span>
        </div>
      )}
    </>
  )
}

export default function UnoCard({
  color,
  number,
  backgroundStyle = 'wavy',
  className,
  id,
  onDrop,
  onCardSelect,
  isDraggable = true,
  cardWidth = 100,
  theme = 'classic',
}: UnoCardProps) {
  const didDrag = useRef(false)
  const setIsDraggingGlobal = useDragStore((state) => state.setIsDragging)
  const [isDragging, setIsDragging] = useState(false)

  const specialCheck: boolean = number === '11' || number === '13' || number === '14'

  const ref = useRef<HTMLDivElement>(null)

  // Get theme configuration
  const themeConfig = useMemo(() => getTheme(theme), [theme])

  // Get colors from theme or fall back to classic colors
  const colors = themeConfig.colors || classicColors

  // Native HTML5 drag handlers
  const handleDragStart = (e: React.DragEvent) => {
    if (!isDraggable) {
      e.preventDefault()
      return
    }
    didDrag.current = true
    setIsDragging(true)
    setIsDraggingGlobal(true)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('application/json', JSON.stringify({ color, number, id }))
  }

  const handleDragEnd = (e: React.DragEvent) => {
    setIsDragging(false)
    setIsDraggingGlobal(false)

    if (e.dataTransfer.dropEffect !== 'none' && onDrop) {
      onDrop({ color, number, id })
    }

    setTimeout(() => (didDrag.current = false), 0)
  }

  const cardColor = colors[color]?.main || classicColors[color].main
  const patternColor = colors[color]?.pattern || classicColors[color].pattern

  // Only get patterns for themes that support them (classic theme)
  const patternInfo = useMemo(() => {
    if (!themeConfig.supportsPatterns) {
      return { image: '', size: 'cover' }
    }
    const getPatterns = themeConfig.getPatterns || getClassicPatterns
    return getPatterns(patternColor)[backgroundStyle] || { image: '', size: 'cover' }
  }, [themeConfig, patternColor, backgroundStyle])

  const blobRef = useRef<HTMLDivElement>(null)

  const [numString, setNumString] = useState(number)
  useEffect(() => {
    switch (number) {
      case '12':
        setNumString('+2')
        break
      case '13':
        setNumString('+4')
        break
      case '14':
        setNumString('Skip')
        break
      default:
        setNumString(number)
        break
    }
  }, [number])

  // Center piece for classic theme - UNCHANGED FROM ORIGINAL
  const classicCenterPiece = useMemo(() => {
    switch (number) {
      case '10':
        return <UnoReverse fillColor={cardColor} />
      case '11':
        return <></>
      case '13':
        return <PlusFour />
      case '14':
        return <OcticonSkip16 color={cardColor} />
      default:
        return numString
    }
  }, [number, cardColor, numString])

  // Make corner font size responsive to card width
  const cornerFontSize = cardWidth ? cardWidth * 0.2 : 16
  const centerFontSize = cardWidth ? cardWidth * 0.4 : 28

  // Determine if using classic theme (default) or custom theme
  const isClassicTheme = theme === 'classic'

  // ALL themes use the same center piece and corner number rendering 
  // to preserve exact proportions - only colors change

  // Card styling based on theme
  const cardStyle = useMemo(() => {
    const baseStyle: React.CSSProperties = {
      opacity: isDragging ? 0.3 : 1,
      backgroundColor: cardColor,
    }

    if (isClassicTheme) {
      // ORIGINAL CLASSIC STYLING - UNCHANGED
      return {
        ...baseStyle,
        backgroundImage: patternInfo.image,
        backgroundSize: patternInfo.size,
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay' as const,
      }
    }

    // Custom theme styling
    const themeCardStyle = themeConfig.cardStyle || {}
    
    // Get custom background pattern if theme provides one
    const customBg = themeConfig.getCustomBackground?.(cardColor) || {}
    
    return {
      ...baseStyle,
      borderWidth: themeCardStyle.borderWidth,
      borderColor: themeCardStyle.borderColor === 'currentColor' ? cardColor : themeCardStyle.borderColor,
      borderRadius: themeCardStyle.borderRadius,
      boxShadow: themeCardStyle.boxShadow?.replace(/currentColor/g, cardColor),
      // Custom background properties
      backgroundColor: customBg.backgroundColor || cardColor,
      backgroundImage: customBg.backgroundImage,
      backgroundSize: customBg.backgroundSize,
      backgroundPosition: customBg.backgroundPosition,
      border: customBg.border,
    }
  }, [isDragging, cardColor, isClassicTheme, patternInfo, themeConfig])
  
  // Get text color from theme (defaults to white for classic/most themes)
  const textColor = useMemo(() => {
    if (isClassicTheme) return 'white'
    return themeConfig.cardStyle?.textColor || 'white'
  }, [isClassicTheme, themeConfig])

  // Card classes based on theme
  const cardClasses = useMemo(() => {
    const baseClasses = `aspect-[0.7] md:max-h-[120px] md:max-w-[84px] max-h-[100px] max-w-[70px] w-full rounded-lg flex flex-col relative overflow-hidden hover:scale-110 transition-all duration-150 cursor-grab ${className || ''}`

    if (isClassicTheme) {
      // ORIGINAL CLASSIC CLASSES - UNCHANGED
      return `${baseClasses} border-4 border-white shadow-inner`
    }

    return baseClasses
  }, [isClassicTheme, className])

  // Render blob based on theme
  const renderBlob = () => {
    if (!isClassicTheme && themeConfig.renderBlob) {
      return themeConfig.renderBlob({ number, cardColor })
    }

    // ORIGINAL CLASSIC BLOB - UNCHANGED
    return (
      <div
        ref={blobRef}
        className={`bg-white absolute inset-0 ${
          number == '11'
            ? '[background:conic-gradient(#dc2626_0deg_90deg,#2461e5_90deg_180deg,#c48604_180deg_270deg,#16a34a_270deg_360deg)] shadow-lg w-[110%] h-[40%] border-3 border-white'
            : 'w-[120%] h-[45%]'
        }  -rotate-[30deg] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] shadow-lg`}
      />
    )
  }

  // Theme visibility controls
  const hideCornerNumbers = themeConfig.hideCornerNumbers ?? false
  const hideCenterPiece = themeConfig.hideCenterPiece ?? false

  // =============================================================================
  // ASSET & LAYERING SYSTEM
  // =============================================================================
  const { assets, layout } = themeConfig
  const hasAssetSystem = !!assets
  
  // Resolve asset URLs
  const baseTextureUrl = assets?.baseTexture
  const frameUrl = assets?.getFrame?.(cardColor) ?? null
  const illustration: IllustrationInfo | null = assets?.getIllustration?.(number, cardColor) ?? null
  const overlays = assets?.overlays || []
  
  // Layout positions with defaults
  const artPosition = layout?.artPosition || {}
  const contentPosition = layout?.contentPosition || {}
  const cornerPosition = layout?.cornerPosition || {}

  // Render the asset layers (only if asset system is enabled)
  const renderAssetLayers = () => {
    if (!hasAssetSystem) return null
    
    return (
      <>
        {/* LAYER 1: Base Texture (Wood/Stone/Parchment) */}
        {baseTextureUrl && (
          <img 
            src={baseTextureUrl} 
            alt=""
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ zIndex: 0 }}
            draggable={false}
          />
        )}

        {/* LAYER 2: The Illustration (Main Art) */}
        {illustration && (
          <img 
            src={illustration.src}
            alt=""
            className="absolute pointer-events-none"
            style={{
              top: artPosition.top || '50%',
              left: artPosition.left || '50%',
              width: artPosition.width || '100%',
              height: artPosition.height || 'auto',
              transform: `
                translate(-50%, -50%) 
                scale(${illustration.scale || 1}) 
                rotate(${illustration.rotate || 0}deg)
                ${illustration.flip ? 'scaleX(-1)' : ''}
              `,
              opacity: illustration.opacity ?? 1,
              zIndex: artPosition.zIndex || 1,
            }}
            draggable={false}
          />
        )}

        {/* LAYER 3: The Frame (Decorative Border Overlay) */}
        {frameUrl && (
          <img 
            src={frameUrl} 
            alt=""
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 10 }}
            draggable={false}
          />
        )}

        {/* LAYER 4: Additional Overlays (Shine, Foil, etc.) */}
        {overlays.map((overlay, index) => (
          <img 
            key={index}
            src={overlay} 
            alt=""
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 11 + index }}
            draggable={false}
          />
        ))}
      </>
    )
  }

  return (
    <div
      ref={ref}
      id={id}
      draggable={isDraggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => !didDrag.current && onCardSelect?.({ color, number, id })}
      style={cardStyle}
      className={cardClasses}
    >
      {/* ASSET LAYERS (if using asset system) */}
      {renderAssetLayers()}

      {/* CENTER PIECE - can be hidden by theme or asset system */}
      {!hideCenterPiece && (
        <div 
          className="flex absolute items-center justify-center"
          style={{
            // Support layout positioning for content
            top: contentPosition.top || '50%',
            left: contentPosition.left || '50%',
            transform: `translate(-50%, -50%) scale(${contentPosition.scale || 1})`,
            width: hasAssetSystem ? 'auto' : '120%',
            height: hasAssetSystem ? 'auto' : '45%',
            zIndex: 20,
          }}
        >
          {typeof classicCenterPiece === 'string' ? (
            <div className="relative">
              <span
                className="barriecito font-black text-[28px] text-center relative"
                style={{
                  color: contentPosition.color || cardColor,
                  WebkitTextStroke: '1.5px white',
                  paintOrder: 'stroke fill',
                  fontSize: `${
                    blobRef.current?.offsetHeight
                      ? blobRef.current.offsetHeight / 1.3
                      : centerFontSize
                  }px`,
                }}
              >
                {classicCenterPiece}
              </span>
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">{classicCenterPiece}</div>
          )}
        </div>
      )}

      {/* BLOB - only render if NOT using asset system */}
      {!hasAssetSystem && renderBlob()}

      {/* Top number - can be hidden by theme */}
      {!hideCornerNumbers && (
        <div
          className="flex justify-start h-[20%] absolute"
          style={{
            top: cornerPosition.topLeft?.top || (specialCheck && number !== '13' ? '4px' : '0'),
            left: cornerPosition.topLeft?.left || (specialCheck && number !== '13' ? '4px' : '0.25rem'),
            zIndex: 25,
          }}
        >
          <span
            className="barriecito font-bold text-[16px] h-full"
            style={{
              fontSize: `${cornerFontSize}px`,
            }}
          >
            <CardNumber number={number} numString={numString} textColor={contentPosition.color || textColor} />
          </span>
        </div>
      )}

      {/* Bottom number - can be hidden by theme */}
      {!hideCornerNumbers && (
        <div
          className="flex justify-end items-end h-[20%] absolute"
          style={{
            bottom: cornerPosition.bottomRight?.bottom || (specialCheck && number !== '13' ? '4px' : '0'),
            right: cornerPosition.bottomRight?.right || (specialCheck && number !== '13' ? '4px' : '0.25rem'),
            zIndex: 25,
          }}
        >
          <span
            className="barriecito font-bold rotate-180 h-full"
            style={{
              fontSize: `${cornerFontSize}px`,
            }}
          >
            <CardNumber number={number} numString={numString} textColor={contentPosition.color || textColor} />
          </span>
        </div>
      )}
    </div>
  )
}
