import { apiGet } from '@/lib/api'
import { Search } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { animate } from '@/lib/motion'
import { BACKEND_URL } from '../constants'
import { cn } from '../lib/utils'

interface GifData {
  id: string
  url: string
  width: number
  height: number
}

interface GifProps {
  onSelect?: (gif: GifData) => void
  className?: string
}

function GifLoader() {
  const r1 = useRef<HTMLDivElement>(null)
  const r2 = useRef<HTMLDivElement>(null)
  const r3 = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (r1.current) animate(r1.current, { transform: 'rotate(360deg)' }, { duration: 2, repeat: Infinity, ease: 'linear' })
    if (r2.current) animate(r2.current, { transform: 'rotate(-360deg)' }, { duration: 1.5, repeat: Infinity, ease: 'linear' })
    if (r3.current) animate(r3.current, { transform: 'rotate(360deg)' }, { duration: 1, repeat: Infinity, ease: 'linear' })
    if (dot.current) animate(dot.current, { opacity: [0.8, 1, 0.8], transform: ['scale(1)', 'scale(1.3)', 'scale(1)'] }, { duration: 1.5, repeat: Infinity })
  }, [])
  return (
    <div className="relative w-24 h-24">
      <div ref={r1} className="absolute inset-0 rounded-full border-4 border-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80" style={{ maskImage: 'linear-gradient(to bottom, transparent 10%, black 50%, transparent 90%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 10%, black 50%, transparent 90%)' }} />
      <div ref={r2} className="absolute inset-2 rounded-full border-4 border-transparent bg-gradient-to-l from-cyan-400 via-blue-500 to-indigo-600 opacity-70" style={{ maskImage: 'linear-gradient(to right, transparent 10%, black 50%, transparent 90%)', WebkitMaskImage: 'linear-gradient(to right, transparent 10%, black 50%, transparent 90%)' }} />
      <div ref={r3} className="absolute inset-4 rounded-full border-4 border-transparent bg-gradient-to-tr from-purple-400 to-pink-600 opacity-90" style={{ maskImage: 'linear-gradient(45deg, transparent 20%, black 50%, transparent 80%)', WebkitMaskImage: 'linear-gradient(45deg, transparent 20%, black 50%, transparent 80%)' }} />
      <div ref={dot} className="absolute inset-0 m-auto w-4 h-4 rounded-full bg-gradient-to-br from-white to-indigo-300 shadow-lg shadow-indigo-500/50" style={{ willChange: 'transform, opacity' }} />
    </div>
  )
}

function GifCard({ gif, onSelect }: { gif: GifData; onSelect?: (gif: GifData) => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'scale(1) translateY(0)' }, { duration: 0.2 })
  }, [])
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onSelect?.(gif)}
      className="relative group aspect-video rounded-lg overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 ring-offset-2 ring-offset-zinc-900 transition-transform duration-200 hover:scale-[1.03] hover:z-10 active:scale-95"
      style={{ opacity: 0, transform: 'scale(0.9) translateY(10px)', willChange: 'transform, opacity' }}
    >
      <img src={gif.url} alt="gif" className="w-full h-full object-cover" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </button>
  )
}

export default function Gif({ onSelect, className }: GifProps) {
  const [gifs, setGifs] = useState<GifData[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  const fetchGifs = useCallback(async (query: string) => {
    setLoading(true)
    try {
      const endpoint = query
        ? `${BACKEND_URL}/gif/search?query=${query}`
        : `${BACKEND_URL}/gif/trending`

      const data = await apiGet<GifData[]>(endpoint)
      setGifs(data || [])
    } catch (error) {
      console.error('Failed to fetch gifs', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGifs(debouncedSearch)
  }, [debouncedSearch, fetchGifs])

  return (
    <div
      className={cn(
        'flex flex-col max-h-[300px] h-full w-full bg-zinc-900/90 backdrop-blur-md rounded-xl border border-zinc-800/50 shadow-xl overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-zinc-800/50 bg-zinc-900/50">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors duration-300" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search KLIPY"
            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-20 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all duration-300"
          />
          <img
            src="/klipysearchbar.png"
            alt="Powered by Klipy"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-5 opacity-60 hover:opacity-100 transition-opacity"
          />
        </div>
      </div>

      {/* Grid */}
      <div
        className="flex-1 min-h-0 overflow-y-auto p-2 sm:p-4 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent"
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', overscrollBehavior: 'contain' }}
      >
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-6">
            <GifLoader />
            <p className="text-sm font-medium text-zinc-400 tracking-wider animate-pulse">
              Loading GIFs...
            </p>
          </div>
        ) : gifs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 gap-3">
            <div className="p-3 bg-zinc-800/50 rounded-full">
              <Search className="w-6 h-6 opacity-40" />
            </div>
            <p className="text-sm font-medium opacity-60">No GIFs found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Trending Header - Only show when no search query */}
            {!debouncedSearch && (
              <h3 className="text-sm font-medium text-zinc-400 px-2">Trending</h3>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
              {gifs.map((gif) => (
                <GifCard key={gif.id} gif={gif} onSelect={onSelect} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
