import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Native debounce; use instead of lodash-es debounce. */
export function debounce<A extends unknown[], R>(fn: (...args: A) => R, delay: number): (...args: A) => void {
  let t: ReturnType<typeof setTimeout>
  return (...args: A) => {
    clearTimeout(t)
    t = setTimeout(() => fn(...args), delay)
  }
}
