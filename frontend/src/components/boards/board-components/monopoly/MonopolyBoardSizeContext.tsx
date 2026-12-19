import { createContext, type ReactNode, useMemo } from 'react'
import {
  buildFlatMonopolyBoardLayoutContext,
  type MonopolyBoardLayoutContextValue,
} from './monopolyCardLayout'

export type { MonopolyBoardLayoutContextValue }

export const MonopolyBoardLayoutContext = createContext<MonopolyBoardLayoutContextValue | undefined>(
  undefined,
)

export function MonopolyBoardLayoutProvider({
  boardSizePx,
  themeId,
  children,
}: {
  boardSizePx: number
  themeId: string
  children: ReactNode
}) {
  const value = useMemo(
    () => buildFlatMonopolyBoardLayoutContext(boardSizePx, themeId),
    [boardSizePx, themeId],
  )

  return (
    <MonopolyBoardLayoutContext.Provider value={value}>{children}</MonopolyBoardLayoutContext.Provider>
  )
}
