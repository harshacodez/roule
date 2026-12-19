import { memo, Suspense, useEffect, lazy, useLayoutEffect, useState } from 'react'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { setNavigateRef } from '@/history'
import { DocumentHead } from '@/seo/DocumentHead'
import { Toaster } from 'sonner'
import { Loader2 } from 'lucide-react'

import { useAuthContext } from './firebase/AuthProvider'
import useGameStore from './stores/gameStore'
import { usePerformanceStore } from './stores/performanceStore'
import { useUserStore } from './stores/userStore'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { STORE_ROUTE_LOADING, STORE_ROUTE_READY } from '@/lib/storeNavigation'

import type { ReactNode } from 'react'

const MemoDndProvider = memo(({ children }: { children: ReactNode }) => {
  return <DndProvider backend={HTML5Backend}>{children}</DndProvider>
})
MemoDndProvider.displayName = 'MemoDndProvider'

// Lazy Load Pages & Heavy Components
const BoardCreator = lazy(() => import('./components/boards/BoardCreator'))
const UnoCardCreator = lazy(() => import('./components/boards/board-creators/unoCardCreator'))
const AuthPage = lazy(() => import('./pages/auth/Login'))
const Profile = lazy(() => import('./pages/auth/Profile'))
const ErrorPage = lazy(() => import('./pages/ErrorPage'))
const Game = lazy(() => import('./pages/GameBoard'))
const Games = lazy(() => import('./pages/Games'))
const NotFound = lazy(() => import('./pages/NotFound'))
const ResultScreen = lazy(() => import('./pages/ResultScreen'))
const StartScreen = lazy(() => import('./pages/StartScreen'))
const RoomRedirect = lazy(() => import('./pages/RoomRedirect'))
const Store = lazy(() => import('./pages/Store'))
const Checkout = lazy(() => import('./pages/Checkout'))
const CancelPage = lazy(() => import('./pages/CancelPage'))
const SuccessPage = lazy(() => import('./pages/SuccessPage'))
const TermsOfService = lazy(() => import('./pages/legal/TermsOfService'))
const PrivacyPolicy = lazy(() => import('./pages/legal/PrivacyPolicy'))
const BugReportPage = lazy(() => import('./pages/BugReportPage'))
const MyBoards = lazy(() => import('./pages/MyBoards'))

// Dev-only: not in production build (tree-shaken when import.meta.env.DEV is false)
const Tester = import.meta.env.DEV ? lazy(() => import('./testers/Tester')) : null
const MonopolyThemeTester = import.meta.env.DEV ? lazy(() => import('./testers/MonopolyThemeTester')) : null
const GameSimulator = import.meta.env.DEV ? lazy(() => import('./pages/GameSimulator')) : null

const AppRoutes = memo(function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-[100] flex min-h-[100dvh] w-full items-center justify-center bg-background/90 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Games />} />
        <Route path="/play-monopoly-online" element={<Games />} />
        <Route path="/play-ludo-online" element={<Games />} />
        <Route path="/play-uno-online" element={<Games />} />
        <Route path="/no-download-no-signup-games" element={<Games />} />
        <Route path="/game/:gamename/:gameid" element={<Game />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path={`/start/:gameSlug/:gameId`} element={<StartScreen />} />
        <Route path="/room/:gameId" element={<RoomRedirect />} />
        <Route path="/board-creator/:boardId" element={<BoardCreator />} />
        <Route path="/my-boards" element={<MyBoards />} />
        <Route path="/crazy-8s-deck" element={<UnoCardCreator />} />
        <Route path={`/result/:gameSlug/:gameId`} element={<ResultScreen />} />
        <Route path="/store" element={<Store />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/cancel" element={<CancelPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/error" element={<ErrorPage />} />
        {Tester && <Route path="/tester" element={<Tester />} />}
        {MonopolyThemeTester && <Route path="/monopoly-themes" element={<MonopolyThemeTester />} />}
        {GameSimulator && <Route path="/dev/game-simulator" element={<GameSimulator />} />}
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/bug-report" element={<BugReportPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
})
AppRoutes.displayName = 'AppRoutes'

export default function App() {
  const setUser = useUserStore(state => state.setUser)
  const { user, loading } = useAuthContext()
  const location = useLocation()
  const navigate = useNavigate()
  const isMobile = useMediaQuery({ maxWidth: 767 })
  const [storeRouteLoading, setStoreRouteLoading] = useState(false)

  useEffect(() => {
    const onLoad = () => setStoreRouteLoading(true)
    const onReady = () => setStoreRouteLoading(false)
    window.addEventListener(STORE_ROUTE_LOADING, onLoad)
    window.addEventListener(STORE_ROUTE_READY, onReady)
    return () => {
      window.removeEventListener(STORE_ROUTE_LOADING, onLoad)
      window.removeEventListener(STORE_ROUTE_READY, onReady)
    }
  }, [])

  useEffect(() => {
    setNavigateRef(navigate)
  }, [navigate])

  // Optional: prefetch Firebase bundle when the page is idle
  useEffect(() => {
    if (typeof window === 'undefined') return
    const prefetch = () => {
      import('./firebase/firebase').catch(() => {
        // ignore prefetch errors
      })
    }
    if ('requestIdleCallback' in window) {
      ;(window as any).requestIdleCallback(prefetch)
    } else {
      const id = setTimeout(prefetch, 3000)
      return () => clearTimeout(id)
    }
  }, [])

  useLayoutEffect(() => {
    if (user) {
      setUser({
        name: user.displayName || 'Anonymous',
        id: user.uid,
        userColor: '#ff0000',
        isAnon: user?.isAnonymous,
      })
    }
  }, [user, setUser])

  useEffect(() => {
    if (location.pathname.includes('start')) {
      useGameStore.getState().setStartError(null)
      useGameStore.getState().setPlayers([])
    }
  }, [location.pathname])

  useEffect(() => {
    usePerformanceStore.getState().init()
  }, [])

  if (loading) {
    return null // Loading screen is handled by AuthProvider
  }

  return (
    <>
      <DocumentHead />
      {storeRouteLoading && (
        <div
          className="fixed inset-0 z-[9999] flex min-h-[100dvh] items-center justify-center bg-background/90 backdrop-blur-sm"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <span className="sr-only">Loading store…</span>
          <Loader2 className="h-11 w-11 shrink-0 animate-spin text-primary" aria-hidden />
        </div>
      )}
      <section className="flex w-full min-h-full flex-col">
        <Toaster theme="dark" position={isMobile ? 'top-center' : 'bottom-right'} />
        <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col">
          <MemoDndProvider>
            <AppRoutes />
          </MemoDndProvider>
        </div>
      </section>
    </>
  )
}
