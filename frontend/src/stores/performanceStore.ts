import { create } from 'zustand'

type PerformanceTier = 'high' | 'medium' | 'low' | 'ultra-low'

interface PerformanceStore {
  tier: PerformanceTier
  isLowSpec: boolean
  reducedMotion: boolean
  init: () => void
  shouldDisableEffects: () => boolean
  shouldSimplifyAnimations: () => boolean
  shouldUseStaticShadows: () => boolean
  getAnimationDuration: (baseDuration: number) => number
}

export const usePerformanceStore = create<PerformanceStore>((set) => ({
  tier: 'high',
  isLowSpec: false,
  reducedMotion: false,

  init: () => {
    // Always run at full quality on every device
    set({ tier: 'high', isLowSpec: false, reducedMotion: false })
    document.body.classList.remove('perf-high', 'perf-medium', 'perf-low', 'perf-ultra-low', 'low-perf')
    document.body.classList.add('perf-high')
  },

  shouldDisableEffects: () => false,

  shouldSimplifyAnimations: () => false,

  shouldUseStaticShadows: () => false,

  getAnimationDuration: (baseDuration: number) => baseDuration,
}))
