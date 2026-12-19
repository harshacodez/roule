import { usePerformanceFeatures } from '@/hooks/useOptimizedAnimation'
import { useUnoStore } from '@/stores/unoStore'
import { animate } from '@/lib/motion'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { BackgroundPattern, ThemeName } from './themes/front'
import UnoCard, { type UnoCardProps } from './unoCard'
import { For } from 'million/react';

interface UnoHandProps {
  hand: UnoCardProps[]
  onDrop: (card: UnoCardProps) => void
  isMobile: boolean
  selectedCard: UnoCardProps | null
  onCardSelect: (card: UnoCardProps) => void
  theme?: ThemeName
  cardBackgroundStyle?: BackgroundPattern
  waveAnimation?: boolean
}

function UnoHand({
  hand,
  onDrop,
  isMobile,
  selectedCard,
  onCardSelect,
  theme: _theme = 'classic',
  cardBackgroundStyle,
  waveAnimation = false,
}: UnoHandProps) {
  const ref = useRef<HTMLDivElement>(null)
  const animatingCardIds = useUnoStore((state) => state.animatingCardIds)
  const perfFeatures = usePerformanceFeatures()

  const [containerWidth, setContainerWidth] = useState(0)

  // Update container width on resize
  useEffect(() => {
    const updateWidth = () => {
      if (ref.current) {
        setContainerWidth(ref.current.offsetWidth)
      }
    }

    updateWidth()
    window.addEventListener('resize', updateWidth)

    return () => {
      window.removeEventListener('resize', updateWidth)
    }
  }, [])

  // Calculate responsive card dimensions and row layout
  const { cardWidth, cardHeight, cardSpacing, containerHeight, rows } = useMemo(() => {
    if (containerWidth === 0 || hand.length === 0) {
      return {
        cardWidth: 100,
        cardHeight: 142.86,
        cardSpacing: 0,
        containerHeight: 182.86,
        rows: [[]],
      }
    }

    const overlapFactor = isMobile ? 0.35 : 0.3
    const effectiveSpacingRatio = 1 - overlapFactor
    const minCardWidth = 45
    const maxCardWidth = 85 // Reduced max width
    const maxCardsPerRow = 12

    let numRows = 1
    let calculatedCardWidth = 0
    let cardsPerRow = hand.length

    // Find optimal row count satisfying all constraints
    while (numRows <= hand.length) {
      cardsPerRow = Math.ceil(hand.length / numRows)

      // Constraint 1: Max cards per row
      if (cardsPerRow > maxCardsPerRow) {
        numRows++
        continue
      }

      // Calculate potential card width
      calculatedCardWidth = containerWidth / (1 + (cardsPerRow - 1) * effectiveSpacingRatio)

      // Constraint 2: Min card width
      if (calculatedCardWidth < minCardWidth && numRows < hand.length) {
        numRows++
        continue
      }

      // If constraints met, break
      break
    }

    // Clamp card width
    calculatedCardWidth = Math.max(minCardWidth, Math.min(calculatedCardWidth, maxCardWidth))
    const calculatedSpacing = calculatedCardWidth * effectiveSpacingRatio

    // Split cards into rows (first cards should be in bottom row)
    const cardRows: UnoCardProps[][] = []
    for (let i = 0; i < hand.length; i += cardsPerRow) {
      const row = hand.slice(i, i + cardsPerRow).map((card) => ({
        ...card,
        id: card.id || `card-${i}`,
      }))
      cardRows.push(row)
    }
    // Reverse rows so first cards are in bottom row (closest to player)
    cardRows.reverse()

    const calculatedCardHeight = calculatedCardWidth / 0.7

    // Calculate height for each row (compact stacking)
    let maxRowHeight = 0
    cardRows.forEach((row) => {
      let rowHeight = calculatedCardHeight + 20 // Reduced base height
      if (!isMobile && row.length > 1) {
        const maxRotationAngle = Math.min(row.length * 3, 30) // Reduced rotation
        const rotationRadians = (maxRotationAngle * Math.PI) / 180
        const rowWidth = calculatedCardWidth + (row.length - 1) * calculatedSpacing
        const additionalHeight = (rowWidth / 2) * Math.sin(rotationRadians) * 0.3 // Reduced multiplier
        rowHeight += additionalHeight
      }
      maxRowHeight = Math.max(maxRowHeight, rowHeight)
    })

    // Compact stacking: rows overlap slightly for tighter arrangement
    const totalHeight =
      cardRows.length > 1
        ? maxRowHeight + (cardRows.length - 1) * (maxRowHeight * 0.6) // 60% overlap
        : maxRowHeight

    return {
      cardWidth: calculatedCardWidth,
      cardHeight: calculatedCardHeight,
      cardSpacing: calculatedSpacing,
      containerHeight: totalHeight,
      rows: cardRows,
    }
  }, [containerWidth, hand, isMobile])

  // ============================================================
  // PRE-CALCULATE ALL CARD RENDER DATA
  // All position, rotation, scale calculations happen here ONCE.
  // No calculations during the actual render phase.
  // ============================================================
  interface CardRenderData {
    card: UnoCardProps
    width: number
    x: number
    y: number
    bottom: number
    rotation: number
    scale: number
    zIndex: number
    isSelected: boolean
    isAnimating: boolean
    boxShadow: string
    globalIndex: number
  }

  const cardRenderData = useMemo<CardRenderData[]>(() => {
    const renderData: CardRenderData[] = []
    
    rows.forEach((row, rowIndex) => {
      const rowLength = row.length
      const totalRowWidth = cardWidth + (rowLength - 1) * cardSpacing
      const centeringOffset = (containerWidth - totalRowWidth) / 2

      // Calculate row height for positioning
      let rowHeight = cardHeight + 20
      if (!isMobile) {
        const maxRotationAngle = Math.min(rowLength * 3, 30)
        const rotationRadians = (maxRotationAngle * Math.PI) / 180
        const additionalHeight = (totalRowWidth / 2) * Math.sin(rotationRadians) * 0.3
        rowHeight += additionalHeight
      }

      const reversedRowIndex = rows.length - 1 - rowIndex
      const overlapOffset = rowHeight * 0.6
      const rowBottom = reversedRowIndex * overlapOffset

      row.forEach((card, cardIndex) => {
        const isSelected = selectedCard?.id === card.id
        const globalIndex = rows.slice(reversedRowIndex + 1).reduce((sum, r) => sum + r.length, 0) + cardIndex
        const isAnimating = animatingCardIds.includes(card.id || '')

        // Pre-calculate rotation for desktop
        const maxRotationAngle = Math.min(row.length * 3, 30)
        const middleIndex = (row.length - 1) / 2
        const rotationPerCard = row.length > 1 ? maxRotationAngle / (row.length - 1) : 0
        const baseRotation = (cardIndex - middleIndex) * rotationPerCard * 2

        let currentRotation = isMobile ? 0 : baseRotation
        let translateY = 0
        let scale = 1
        let boxShadow = '0px 2px 5px rgba(0,0,0,0.1)'

        if (isSelected) {
          translateY = -40
          scale = 1.1
          boxShadow = '0px 10px 30px rgba(0,0,0,0.3)'
          currentRotation = 0
        }

        const rowDepth = (rows.length - 1 - reversedRowIndex) * 2
        const enhancedShadow = `${rowDepth}px ${2 + rowDepth}px ${8 + rowDepth}px rgba(0,0,0,0.15)`

        renderData.push({
          card,
          width: cardWidth,
          x: centeringOffset + cardIndex * cardSpacing,
          y: translateY,
          bottom: rowBottom + 20,
          rotation: currentRotation,
          scale,
          zIndex: isSelected ? 1000 : globalIndex + (rows.length - 1 - reversedRowIndex) * 10,
          isSelected,
          isAnimating,
          boxShadow: isSelected ? boxShadow : enhancedShadow,
          globalIndex,
        })
      })
    })

    return renderData
  }, [rows, cardWidth, cardHeight, cardSpacing, containerWidth, isMobile, selectedCard, animatingCardIds])

  function UnoCardDesktopItem({
    data: d,
    waveAnimation: wave,
    cardBackgroundStyle: bgStyle,
    onDrop: drop,
    onCardSelect: cardSelect,
    perfFeatures: perf,
  }: {
    data: CardRenderData
    waveAnimation: boolean
    cardBackgroundStyle?: BackgroundPattern
    _theme: ThemeName
    onDrop: (card: UnoCardProps) => void
    onCardSelect: (card: UnoCardProps) => void
    perfFeatures: ReturnType<typeof usePerformanceFeatures>
  }) {
    const elRef = useRef<HTMLDivElement>(null)
    const shouldAnimate = d.isAnimating && perf.enableAnimations
    const duration = shouldAnimate ? 0.35 : 0
    const delay = shouldAnimate ? Math.min(d.globalIndex * perf.cardEntryDelay, 0.2) : 0
    useEffect(() => {
      if (!shouldAnimate) return
      if (!elRef.current) return
      animate(
        elRef.current,
        {
          opacity: d.isAnimating ? 0 : 1,
          x: d.x,
          y: d.y,
          scale: d.scale,
          rotate: d.rotation,
        },
        { duration, delay }
      )
    }, [shouldAnimate, d.x, d.y, d.scale, d.rotation, d.isAnimating, d.globalIndex, duration, delay])
    return (
      <div
        ref={elRef}
        id={`card-container-${d.card.id}`}
        className="ucard-container absolute overflow-visible"
        style={{
          width: `${d.width}px`,
          bottom: `${d.bottom}px`,
          transformOrigin: 'bottom center',
          zIndex: d.zIndex,
          boxShadow: d.boxShadow,
          opacity: d.isAnimating ? 0 : 1,
          transform: `translate(${d.x}px, ${d.y}px) scale(${d.scale}) rotate(${d.rotation}deg)`,
          willChange: shouldAnimate ? 'transform, opacity' : 'auto',
        }}
      >
        {wave ? (
          <div className="unodeck-card-wave" style={{ animationDelay: `${d.globalIndex * 0.12}s` }}>
            <UnoCard {...d.card} id={d.card.id} onDrop={drop} onCardSelect={cardSelect} isDraggable={true} cardWidth={d.width} theme={_theme} backgroundStyle={bgStyle ?? d.card.backgroundStyle} />
          </div>
        ) : (
          <UnoCard {...d.card} id={d.card.id} onDrop={drop} onCardSelect={cardSelect} isDraggable={true} cardWidth={d.width} theme={_theme} backgroundStyle={bgStyle ?? d.card.backgroundStyle} />
        )}
      </div>
    )
  }

  // ============================================================
  // RENDER PHASE - Just read pre-calculated data, no calculations
  // ============================================================
  const renderCards = () =>
    cardRenderData.map((data) => {
      if (isMobile) {
        return (
          <div
            key={data.card.id}
            id={`card-container-${data.card.id}`}
            className={`ucard-container absolute ucard-mobile-transition ${data.isSelected ? 'selected' : ''}`}
            style={{
              width: `${data.width}px`,
              left: 0,
              transform: `translateX(${data.x}px) ${data.isSelected ? 'translateY(-40px)' : ''}`,
              bottom: `${data.bottom}px`,
              zIndex: data.zIndex,
              boxShadow: data.boxShadow,
              opacity: data.isAnimating ? 0 : 1,
              willChange: 'transform',
            }}
          >
            {waveAnimation ? (
              <div
                className="unodeck-card-wave"
                style={{ animationDelay: `${data.globalIndex * 0.12}s` }}
              >
                <UnoCard
                  {...data.card}
                  id={data.card.id}
                  onDrop={onDrop}
                  onCardSelect={onCardSelect}
                  isDraggable={true}
                  cardWidth={data.width}
                  theme={_theme}
                  backgroundStyle={cardBackgroundStyle ?? data.card.backgroundStyle}
                />
              </div>
            ) : (
              <UnoCard
                {...data.card}
                id={data.card.id}
                onDrop={onDrop}
                onCardSelect={onCardSelect}
                isDraggable={true}
                cardWidth={data.width}
                theme={_theme}
                backgroundStyle={cardBackgroundStyle ?? data.card.backgroundStyle}
              />
            )}
          </div>
        )
      }

      // Desktop: Motion One (opacity + transform only for performance)
      return (
        <UnoCardDesktopItem
          key={data.card.id}
          data={data}
          waveAnimation={waveAnimation}
          cardBackgroundStyle={cardBackgroundStyle}
          _theme={_theme}
          onDrop={onDrop}
          onCardSelect={onCardSelect}
          perfFeatures={perfFeatures}
        />
      )
    })

  return (
    <div
      ref={ref}
      className="card-pivot flex flex-row p-1 rounded-lg relative w-full"
      style={{
        height: `${containerHeight}px`,
      }}
    >
      {isMobile ? (
        <For each={cardRenderData}>
          {(data) => (
            <div
              key={data.card.id}
              id={`card-container-${data.card.id}`}
                  className={`ucard-container absolute ${data.isAnimating ? 'ucard-mobile-transition' : ''} ${
                    data.isSelected ? 'selected' : ''
                  }`}
              style={{
                width: `${data.width}px`,
                left: 0,
                transform: `translateX(${data.x}px) ${data.isSelected ? 'translateY(-40px)' : ''}`,
                bottom: `${data.bottom}px`,
                zIndex: data.zIndex,
                boxShadow: data.boxShadow,
                opacity: data.isAnimating ? 0 : 1,
                willChange: 'transform',
              }}
            >
              {waveAnimation ? (
                <div
                  className="unodeck-card-wave"
                  style={{ animationDelay: `${data.globalIndex * 0.12}s` }}
                >
                  <UnoCard
                    {...data.card}
                    id={data.card.id}
                    onDrop={onDrop}
                    onCardSelect={onCardSelect}
                    isDraggable={true}
                    cardWidth={data.width}
                    theme={_theme}
                    backgroundStyle={cardBackgroundStyle ?? data.card.backgroundStyle}
                  />
                </div>
              ) : (
                <UnoCard
                  {...data.card}
                  id={data.card.id}
                  onDrop={onDrop}
                  onCardSelect={onCardSelect}
                  isDraggable={true}
                  cardWidth={data.width}
                  theme={_theme}
                  backgroundStyle={cardBackgroundStyle ?? data.card.backgroundStyle}
                />
              )}
            </div>
          )}
        </For>
      ) : (
        renderCards()
      )}
    </div>
  )
}

export default memo(UnoHand)
