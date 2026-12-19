import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { apiGet } from '@/lib/api'
import { BACKEND_URL } from '@/constants'
import { getCurrentUser } from '@/firebase/firebase'

const SLUG_MAP: Record<string, string> = {
  monopoly: 'tycoon',
  ludo: 'ludo',
  uno: 'crazy-8s',
}

export default function RoomRedirect() {
  const { gameId } = useParams<{ gameId: string }>()
  const navigate = useNavigate()

  useEffect(() => {
    if (!gameId) return

    let cancelled = false

    ;(async () => {
      try {
        const user = await getCurrentUser()
        const token = await user?.getIdToken()
        const data = await apiGet<{ error?: string; gameType?: string }>(`${BACKEND_URL}/check/${gameId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        if (cancelled) return

        if (data?.error) {
          navigate('/', { replace: true })
          return
        }

        const slug = (data.gameType && SLUG_MAP[data.gameType]) ? SLUG_MAP[data.gameType] : 'ludo'
        navigate(`/start/${slug}/${gameId}`, { replace: true })
      } catch {
        if (!cancelled) {
          navigate('/', { replace: true })
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [gameId, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading room…</p>
      </div>
    </div>
  )
}

