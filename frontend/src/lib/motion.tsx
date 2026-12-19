/**
 * Motion One (@motionone/dom) — WAAPI-driven animations. No framer-motion.
 * Only animate transform and opacity for best performance (60fps on low-end devices).
 */

import { animate as motionAnimate } from "@motionone/dom";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** DOM animate with flexible keyframes (opacity, transform, etc.) for WAAPI */
export function animate(
  element: Element,
  keyframes: Record<string, unknown>,
  options?: { duration?: number; delay?: number | ((i: number) => number); easing?: string | number[]; repeat?: number; [k: string]: unknown }
): ReturnType<typeof motionAnimate> {
  return (motionAnimate as (el: Element, k: Record<string, unknown>, o?: object) => ReturnType<typeof motionAnimate>)(element, keyframes, options);
}

/** Stagger delay helper: stagger(0.05) => delay per index for multi-element animate */
export function stagger(intervalSeconds: number, options?: { startDelay?: number; from?: "first" | "last" | "center" | number }): (i: number) => number {
  const from = options?.from ?? "first";
  const start = options?.startDelay ?? 0;
  return (i: number) => {
    const index = from === "last" ? -i : from === "center" ? i - 0.5 : i;
    return start + index * intervalSeconds;
  };
}

/**
 * Wrapper that keeps children mounted until exit animation completes (AnimatePresence-style).
 * Uses opacity only for exit/enter to stay performant.
 */
export function Presence({
  visible,
  children,
  exitDuration = 0.2,
}: {
  visible: boolean;
  children: ReactNode;
  exitDuration?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  useEffect(() => {
    if (!visible && mounted && ref.current) {
      const ctrl = animate(ref.current, { opacity: 0 }, { duration: exitDuration });
      (ctrl as { finished?: Promise<void> })?.finished?.then(() => setMounted(false));
    } else if (!visible && mounted && !ref.current) {
      setMounted(false);
    }
  }, [visible, mounted, exitDuration]);

  useEffect(() => {
    if (visible && ref.current) {
      animate(ref.current, { opacity: 1 }, { duration: 0.2 });
    }
  }, [visible]);

  if (!mounted) return null;
  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0 }}>
      {children}
    </div>
  );
}

/**
 * Tween a number over time (for display values). Motion One's animate() is DOM-only.
 */
export function tweenNumber(
  from: number,
  to: number,
  duration: number,
  ease: (t: number) => number,
  onUpdate: (value: number) => void,
  onComplete?: () => void
): () => void {
  const start = performance.now();
  let cancelled = false;

  const tick = () => {
    if (cancelled) return;
    const elapsed = (performance.now() - start) / 1000;
    const t = Math.min(1, elapsed / duration);
    const eased = ease(t);
    onUpdate(from + (to - from) * eased);
    if (t < 1) requestAnimationFrame(tick);
    else onComplete?.();
  };
  requestAnimationFrame(tick);
  return () => {
    cancelled = true;
  };
}

/** Ease-out cubic for number tweens */
export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}
