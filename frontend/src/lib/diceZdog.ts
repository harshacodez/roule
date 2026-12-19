import type { DiceProps } from '@/components/boards/board-components/dice/types'

const TEXTURE_IDS = ['wood', 'hearts', 'forest', 'cyberpunk', 'lava'] as const

export type ZdogDiceTextureId = (typeof TEXTURE_IDS)[number]

export function isZdogDiceTexture(id: string): id is ZdogDiceTextureId {
  return (TEXTURE_IDS as readonly string[]).includes(id)
}

/** For Zdog `Dice`: omit `texture` for default die; otherwise pass the skin id. */
export function diceTexturePropsForOptionId(id: string): { texture?: DiceProps['texture'] } {
  if (id === 'default') return {}
  if (isZdogDiceTexture(id)) return { texture: id }
  return {}
}
