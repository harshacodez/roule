import { memo } from 'react'
import useGameStore from '@/stores/gameStore'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from './ui/alert-dialog'
import { Button } from './ui/button'
import { useNavigate } from 'react-router-dom'

const KickedModal = memo(() => {
  const show = useGameStore((s) => s.showKickedModal)
  const navigate = useNavigate()

  if (!show) return null

  return (
    <AlertDialog open={show}>
      <AlertDialogContent
        className="bg-slate-950/95 backdrop-blur-xl border-2 border-red-500/30 shadow-2xl shadow-red-500/10 rounded-3xl w-auto min-w-[320px] max-w-[400px] p-0 overflow-hidden outline-none"
      >
        <div className="relative flex flex-col items-center text-center">
          {/* Red accent strip */}
          <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-red-500 via-orange-500 to-red-500" />

          {/* Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-red-500/10 via-transparent to-transparent pointer-events-none" />

          <div className="relative z-10 pt-10 pb-8 px-8 flex flex-col items-center gap-5">
            {/* Icon */}
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-red-500/20 blur-xl scale-150" />
              <div className="relative bg-gradient-to-br from-red-500 to-red-600 p-4 rounded-2xl shadow-lg shadow-red-500/30 rotate-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" x2="9" y1="9" y2="15" />
                  <line x1="9" x2="15" y1="9" y2="15" />
                </svg>
              </div>
            </div>

            {/* Text */}
            <div className="space-y-2">
              <AlertDialogTitle className="text-2xl font-bold text-white tracking-tight">
                You've been removed
              </AlertDialogTitle>
              <AlertDialogDescription className="text-slate-400 text-sm leading-relaxed max-w-[280px]">
                The other players voted to remove you from this game. You can no longer participate in this session.
              </AlertDialogDescription>
            </div>

            {/* Action */}
            <Button
              onClick={() => {
                useGameStore.getState().setShowKickedModal(false)
                navigate('/')
              }}
              className="w-full rounded-xl py-5 text-base font-bold bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 border-0 text-white shadow-lg shadow-red-500/20 active:scale-[0.98] transition-all"
            >
              Return to Home
            </Button>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
})

KickedModal.displayName = 'KickedModal'

export default KickedModal
