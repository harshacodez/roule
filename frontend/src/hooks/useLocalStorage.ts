import { useEffect, useState } from 'react'

export function useLocalStorage(key: string, initialValue: string | null = null) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? initialValue)

  useEffect(() => {
    const handleStorage = () => {
      setValue(localStorage.getItem(key))
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [key])

  // custom setter updates both localStorage + state
  const setStoredValue = (newValue: string) => {
    localStorage.setItem(key, newValue)
    setValue(newValue)
  }

  return [value, setStoredValue] as const
}
