import type { ComponentType } from 'react'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { CheckerPiece, type GamePieceProps, type PieceType } from './pieces'
import { PawnPiece } from './pieces/PawnPiece'
import PokerPiece from './pieces/PokerPiece'
import LocationPinPiece from './pieces/LocationPinPiece'
import RobotPiece from './pieces/RobotPiece'
import StarToken from './pieces/StarPiece'
import DonutToken from './pieces/DonutPiece'
import WatermelonToken from './pieces/WatermelonPiece'
import RocketPiece from './pieces/RocketPiece'
import CarPiece from './pieces/CarPiece'
import CruiserToken from './pieces/ShipToken'
import BeeToken from './pieces/BeePiece'
import BirdToken from './pieces/DuckPiece'

type CanvasTokenProps = { color?: string; size?: number }

const CANVAS_TOKEN_COMPONENTS: Partial<Record<PieceType, ComponentType<CanvasTokenProps>>> = {
  star: StarToken,
  donut: DonutToken,
  watermelon: WatermelonToken,
  rocket: RocketPiece,
  car: CarPiece,
  ship: CruiserToken,
  bee: BeeToken,
  duck: BirdToken,
}

export default function GamePiece({
  piece = 'checker',
  color = '#e63946',
  size = 48,
  onClick,
  className = '',
  style,
  forceHover,
}: GamePieceProps) {
  const [isMoving, setIsMoving] = useState(false)
  const prevPosRef = useRef<string | null>(null)
  const moveTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    const left = (style as React.CSSProperties)?.left ?? ''
    const top = (style as React.CSSProperties)?.top ?? ''
    const transform = (style as React.CSSProperties)?.transform ?? ''
    const posKey = `${left}|${top}|${transform}`

    if (prevPosRef.current && prevPosRef.current !== posKey) {
      setIsMoving(true)
      if (moveTimeoutRef.current) {
        window.clearTimeout(moveTimeoutRef.current)
      }
      moveTimeoutRef.current = window.setTimeout(() => {
        setIsMoving(false)
      }, 450)
    }
    prevPosRef.current = posKey

    return () => {
      if (moveTimeoutRef.current) window.clearTimeout(moveTimeoutRef.current)
    }
  }, [style])

  const pieceStyle = useMemo(
    () => ({
      willChange: 'transform' as const,
      transform: 'translateZ(0)',
      ...style,
    }),
    [style],
  )

  const pieceProps = {
    color,
    size,
    onClick,
    className,
    style: pieceStyle,
    isMoving,
    forceHover,
  }

  const renderPiece = (pieceType: PieceType) => {
    const CanvasToken = CANVAS_TOKEN_COMPONENTS[pieceType]
    if (CanvasToken) {
      return (
        <div
          onClick={onClick}
          className={className}
          style={{
            width: size,
            minHeight: size,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            cursor: onClick ? 'pointer' : 'default',
            ...pieceStyle,
          }}
        >
          <CanvasToken color={color} size={size} />
        </div>
      )
    }

    switch (pieceType) {
      case 'checker':
        return <CheckerPiece {...pieceProps} />
      case 'pawn':
        return <PawnPiece {...pieceProps} />
      case 'poker':
        return <PokerPiece {...pieceProps} />
      case 'location-pin':
        return <LocationPinPiece {...pieceProps} />
      case 'robot':
        return <RobotPiece {...pieceProps} />
      default:
        return <CheckerPiece {...pieceProps} />
    }
  }

  return renderPiece(piece)
}
