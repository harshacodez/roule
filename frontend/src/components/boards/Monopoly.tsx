import MonopolyBoard from './MonopolyBoard'
import { useMonopolyStore } from '@/stores/monopolyStore'

export default function Monopoly() {
  // Use the live Monopoly theme from store (set by backend),
  // falling back to 'default' if not initialized yet.
  const theme = useMonopolyStore((state) => state.theme || 'default')
  return <MonopolyBoard theme={theme} />
}
