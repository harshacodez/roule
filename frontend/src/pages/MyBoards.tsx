import { useState, useEffect, useRef, type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { animate } from '@/lib/motion'
import { apiPost } from '@/lib/api'
import {
  Plus,
  Loader2,
  ArrowLeft,
  LayoutGrid,
  Pencil,
  Globe,
  Sparkles,
  ChevronRight,
  LogIn,
} from 'lucide-react'
import { toast } from 'sonner'

import Navbar from '@/components/Navbar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { BACKEND_URL } from '@/constants'
import { getCurrentUser } from '@/firebase/firebase'
import { fetchUserMonopolyThemes, type MonopolyThemeSummary } from '@/api/monopolyThemes'

// ─── Background ──────────────────────────────────────────────────────────────

const PageBackground = () => {
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const handleMouseMove = ({ currentTarget, clientX, clientY }: MouseEvent<HTMLDivElement>) => {
    const { left, top } = currentTarget.getBoundingClientRect()
    setMouse({ x: clientX - left, y: clientY - top })
  }

  return (
    <div className="fixed inset-0 z-0 bg-background overflow-hidden" onMouseMove={handleMouseMove}>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:2rem_2rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background: `radial-gradient(650px circle at ${mouse.x}px ${mouse.y}px, var(--primary), transparent 80%)`,
          opacity: 0.08,
        }}
      />
      <div className="absolute inset-0 lg:hidden bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-[-10%] left-[60%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-5%] right-[70%] w-[400px] h-[400px] rounded-full bg-primary/4 blur-3xl pointer-events-none" />
    </div>
  )
}

// ─── Skeleton card ─────────────────────────────────────────────────────────

const SkeletonCard = () => (
  <div className="rounded-2xl border border-border/50 bg-card/40 p-5 animate-pulse">
    <div className="h-28 rounded-xl bg-muted/40 mb-4" />
    <div className="h-4 w-2/3 rounded bg-muted/40 mb-2" />
    <div className="h-3 w-1/3 rounded bg-muted/30" />
  </div>
)

// ─── Board card ────────────────────────────────────────────────────────────

const BOARD_PLACEHOLDER_COLORS = [
  'from-rose-500/20 to-orange-500/10',
  'from-sky-500/20 to-indigo-500/10',
  'from-emerald-500/20 to-teal-500/10',
  'from-violet-500/20 to-purple-500/10',
  'from-amber-500/20 to-yellow-500/10',
  'from-pink-500/20 to-fuchsia-500/10',
]

function BoardCard({
  board,
  index,
  onEdit,
}: {
  board: MonopolyThemeSummary
  index: number
  onEdit: (id: string) => void
}) {
  const gradient = BOARD_PLACEHOLDER_COLORS[index % BOARD_PLACEHOLDER_COLORS.length]
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.35, delay: 0.05 * index })
  }, [index])

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onEdit(board.themeId)}
      onClick={() => onEdit(board.themeId)}
      className="group relative flex flex-col rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm hover:shadow-lg hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300 cursor-pointer"
      style={{ opacity: 0, transform: 'translateY(24px)', willChange: 'transform, opacity' }}
    >
      {/* Thumbnail / Placeholder */}
      <div className={`relative h-32 bg-gradient-to-br ${gradient} flex items-center justify-center overflow-hidden`}>
        <div className="absolute inset-0 bg-[url('/custom_board_banner.webp')] bg-cover bg-center opacity-25 group-hover:opacity-40 transition-opacity duration-300" />
        <div className="relative z-10 flex flex-col items-center gap-1">
          <Globe className="w-8 h-8 text-foreground/30 group-hover:text-foreground/50 transition-colors duration-200" />
        </div>
        {/* Edit pill — appears on hover */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider bg-background/80 backdrop-blur-sm text-foreground border border-border/60 rounded-full px-2.5 py-1 shadow-sm">
            <Pencil className="w-2.5 h-2.5" />
            Edit
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="min-w-0">
          <p className="font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors duration-200">
            {board.name || 'Untitled Board'}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Custom Tycoon Board</p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
      </div>
    </div>
  )
}

// ─── Create-new card ───────────────────────────────────────────────────────

function CreateBoardCard({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.35 })
  }, [])
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-label="Create new board"
      className="group relative flex flex-col rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-lg hover:shadow-primary/10 cursor-pointer disabled:pointer-events-none disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      style={{ opacity: 0, transform: 'translateY(24px)', willChange: 'transform, opacity' }}
    >
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
        {loading ? (
          <>
            <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
            <p className="text-sm font-medium text-primary">Creating…</p>
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center group-hover:bg-primary/25 group-hover:scale-110 transition-all duration-300">
              <Plus className="w-6 h-6 text-primary" strokeWidth={2.5} />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-primary">New Board</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Any country & city</p>
            </div>
          </>
        )}
      </div>
    </button>
  )
}

// ─── Header ─────────────────────────────────────────────────────────────────

function MyBoardsHeader({
  onBack,
  isLoading,
  boardsLength,
  isCreating,
  onCreateBoard,
}: {
  onBack: () => void
  isLoading: boolean
  boardsLength: number
  isCreating: boolean
  onCreateBoard: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.3 })
  }, [])
  return (
    <div ref={ref} className="mb-8" style={{ opacity: 0, transform: 'translateY(-12px)', willChange: 'transform, opacity' }}>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-150 mb-5 cursor-pointer group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-150" />
        Back to games
      </button>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Custom Tycoon
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">My Boards</h1>
          <p className="text-sm text-muted-foreground mt-1.5">Design your own Tycoon board with any country and city.</p>
        </div>
        {!isLoading && boardsLength > 0 && (
          <button
            type="button"
            onClick={onCreateBoard}
            disabled={isCreating}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200 disabled:pointer-events-none disabled:opacity-70 cursor-pointer shrink-0"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" strokeWidth={2.5} />}
            {isCreating ? 'Creating…' : 'New Board'}
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Empty state ───────────────────────────────────────────────────────────

function EmptyState({ onCreateClick, loading }: { onCreateClick: () => void; loading: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.4 })
  }, [])
  return (
    <div ref={ref} className="flex flex-col items-center justify-center gap-6 py-20 px-4 text-center" style={{ opacity: 0, transform: 'translateY(20px)', willChange: 'transform, opacity' }}>
      <div className="relative">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center shadow-lg shadow-primary/10">
          <LayoutGrid className="w-10 h-10 text-primary/70" />
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-md">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
      </div>
      <div>
        <h2 className="text-xl font-bold text-foreground mb-2">No boards yet</h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          Create your first custom Tycoon board with any country and city you like.
        </p>
      </div>
      <button
        type="button"
        onClick={onCreateClick}
        disabled={loading}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30 transition-all duration-200 disabled:pointer-events-none disabled:opacity-70 cursor-pointer hover:-translate-y-0.5 active:scale-[0.97] transition-transform"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" strokeWidth={2.5} />}
        {loading ? 'Creating…' : 'Create Your First Board'}
      </button>
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────

export default function MyBoards() {
  const navigate = useNavigate()
  const [boards, setBoards] = useState<MonopolyThemeSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [showAnonymousLoginDialog, setShowAnonymousLoginDialog] = useState(false)

  useEffect(() => {
    fetchUserMonopolyThemes()
      .then(setBoards)
      .finally(() => setIsLoading(false))
  }, [])

  const handleCreateBoard = async () => {
    if (isCreating) return
    const user = await getCurrentUser()
    if (!user) {
      toast.error('You must be logged in to create a board')
      return
    }
    if (user.isAnonymous) {
      setShowAnonymousLoginDialog(true)
      return
    }
    try {
      setIsCreating(true)
      const token = await user.getIdToken()

      const data = await apiPost<{ boardId?: string }>(`${BACKEND_URL}/board/create`, undefined, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!data?.boardId) {
        toast.error('Board could not be created')
        setIsCreating(false)
        return
      }

      navigate(`/board-creator/${data.boardId}?new=true`)
    } catch (err) {
      console.error(err)
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      toast.error(msg || 'Something went wrong while creating the board')
      setIsCreating(false)
    }
  }

  const handleEditBoard = (boardId: string) => {
    navigate(`/board-creator/${boardId}`)
  }

  return (
    <div className="relative min-h-screen flex flex-col font-sans bg-background text-foreground selection:bg-primary/20 overflow-x-hidden">
      <PageBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navbar */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
          <Navbar />
        </div>

        <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">

          {/* Header */}
          <MyBoardsHeader
            onBack={() => navigate('/')}
            isLoading={isLoading}
            boardsLength={boards.length}
            isCreating={isCreating}
            onCreateBoard={handleCreateBoard}
          />

          {/* Content */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : boards.length === 0 ? (
            <EmptyState onCreateClick={handleCreateBoard} loading={isCreating} />
          ) : (
            <div>
                {/* Board count */}
                <p className="text-xs text-muted-foreground mb-4 font-medium">
                  {boards.length} {boards.length === 1 ? 'board' : 'boards'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Create new — first slot */}
                  <CreateBoardCard onClick={handleCreateBoard} loading={isCreating} />

                  {/* Existing boards */}
                  {boards.map((board, index) => (
                    <BoardCard
                      key={board.themeId}
                      board={board}
                      index={index}
                      onEdit={handleEditBoard}
                    />
                  ))}
                </div>

                <div className="mt-6 sm:hidden">
                  <button
                    type="button"
                    onClick={handleCreateBoard}
                    disabled={isCreating}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.97] transition-all duration-200 disabled:pointer-events-none disabled:opacity-70 cursor-pointer"
                  >
                    {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" strokeWidth={2.5} />}
                    {isCreating ? 'Creating…' : 'Create New Board'}
                  </button>
                </div>
              </div>
            )}
        </main>
      </div>

      <Dialog open={showAnonymousLoginDialog} onOpenChange={setShowAnonymousLoginDialog}>
        <DialogContent showCloseButton>
          <DialogHeader>
            <DialogTitle>Sign in to create boards</DialogTitle>
            <DialogDescription>
              Creating and saving custom boards is only available for signed-in accounts. Sign in with Google or email to create your own Tycoon boards.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowAnonymousLoginDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowAnonymousLoginDialog(false)
                navigate('/login')
              }}
              className="gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign in
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
