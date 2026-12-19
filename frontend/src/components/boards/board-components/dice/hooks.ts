import { useCallback, useEffect } from 'react'

export const useKeyboardTrigger = (triggers: string[] | undefined, rollDice: () => void) => {
  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (triggers?.length && triggers.includes(event.key)) {
        rollDice()
      }
    },
    [triggers, rollDice]
  )

  useEffect(() => {
    if (typeof window !== 'undefined' && triggers?.length) {
      window.addEventListener('keypress', handleKeyPress)
      return () => {
        window.removeEventListener('keypress', handleKeyPress)
      }
    }
  }, [triggers, handleKeyPress])
}
