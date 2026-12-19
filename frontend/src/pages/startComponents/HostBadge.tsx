import { Badge } from '@/components/ui/badge'
import { Crown } from 'lucide-react'

interface HostBadgeProps {
  isHost: boolean
}

export default function HostBadge({ isHost }: HostBadgeProps) {
  if (!isHost) return null
  return (
    <Badge className="bg-yellow-500/20 text-yellow-600 border-yellow-500/30">
      <Crown className="w-3 h-3 mr-1" /> Host
    </Badge>
  )
}
