import { useMemo } from 'react'
import { usePerformanceStore } from '@/stores/performanceStore'

type Transition = { type?: 'spring' | 'tween'; duration?: number; ease?: string | number[]; stiffness?: number; damping?: number; mass?: number }

/**
 * Hook that returns optimized animation settings based on device performance tier.
 * Use this in any component that needs to animate to ensure consistent
 * performance across all device types.
 */
export function useOptimizedAnimation() {
  const tier = usePerformanceStore((state) => state.tier)
  const shouldSimplify = usePerformanceStore((state) => state.shouldSimplifyAnimations)
  const shouldDisable = usePerformanceStore((state) => state.shouldDisableEffects)
  const getDuration = usePerformanceStore((state) => state.getAnimationDuration)

  return useMemo(() => {
    // No animations for ultra-low
    if (shouldDisable()) {
      return {
        // Return instant/no-op variants
        spring: { type: 'tween' as const, duration: 0 },
        tween: { duration: 0 },
        shouldAnimate: false,
        animationScale: 0,
      }
    }

    // Simplified animations for low
    if (shouldSimplify()) {
      return {
        spring: {
          type: 'spring' as const,
          stiffness: 500,
          damping: 40,
          mass: 0.5,
        } as Transition,
        tween: {
          type: 'tween' as const,
          duration: 0.15,
          ease: 'easeOut',
        } as Transition,
        shouldAnimate: true,
        animationScale: 0.5,
      }
    }

    // Medium tier - slightly reduced
    if (tier === 'medium') {
      return {
        spring: {
          type: 'spring' as const,
          stiffness: 400,
          damping: 35,
          mass: 0.8,
        } as Transition,
        tween: {
          type: 'tween' as const,
          duration: 0.2,
          ease: 'easeOut',
        } as Transition,
        shouldAnimate: true,
        animationScale: 0.75,
      }
    }

    // High tier - full animations
    return {
      spring: {
        type: 'spring' as const,
        stiffness: 300,
        damping: 25,
        mass: 1,
      } as Transition,
      tween: {
        type: 'tween' as const,
        duration: 0.3,
        ease: [0.25, 0.1, 0.25, 1],
      } as Transition,
      shouldAnimate: true,
      animationScale: 1,
    }
  }, [tier, shouldSimplify, shouldDisable, getDuration])
}

/**
 * Returns CSS transition string optimized for current performance tier.
 * Use for non-Framer-Motion CSS transitions.
 */
export function useOptimizedTransition(property: string = 'all') {
  const tier = usePerformanceStore((state) => state.tier)

  return useMemo(() => {
    switch (tier) {
      case 'ultra-low':
        return 'none'
      case 'low':
        return `${property} 0.15s ease-out`
      case 'medium':
        return `${property} 0.2s ease-out`
      default:
        return `${property} 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)`
    }
  }, [tier, property])
}

/**
 * Returns whether specific features should be enabled based on performance tier.
 */
export function usePerformanceFeatures() {
  const tier = usePerformanceStore((state) => state.tier)

  return useMemo(() => ({
    // Feature flags based on tier
    enableParticles: tier === 'high',
    enableGlassEffect: tier === 'high' || tier === 'medium',
    enableComplexShadows: tier === 'high',
    enableHoverEffects: tier !== 'ultra-low',
    enableSvgPatterns: tier !== 'ultra-low',
    enableAnimations: tier !== 'ultra-low',
    maxStackedCards: tier === 'ultra-low' ? 1 : tier === 'low' ? 2 : 3,
    cardEntryDelay: tier === 'ultra-low' ? 0 : tier === 'low' ? 0.02 : 0.03,
    
    // Coin and money animations
    enableCoinAnimations: tier === 'high' || tier === 'medium',
    enableMoneyParticles: tier === 'high',
    enableMoneyShake: tier !== 'ultra-low' && tier !== 'low',
    enableMoneyGlow: tier === 'high' || tier === 'medium',
    moneyAnimationIntensity: tier === 'high' ? 1 : tier === 'medium' ? 0.6 : tier === 'low' ? 0.3 : 0,
  }), [tier])
}
