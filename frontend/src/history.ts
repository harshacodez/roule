/**
 * Thin adapter so non-React code (socket handlers, etc.) can navigate.
 * Set once by a component inside Router via setNavigateRef(useNavigate()).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type NavigateFn = (to: any, options?: { replace?: boolean }) => void

let navigateRef: NavigateFn | null = null

export function setNavigateRef(fn: NavigateFn) {
  navigateRef = fn
}

const history = {
  push(path: string) {
    navigateRef?.(path)
  },
  replace(path: string) {
    navigateRef?.(path, { replace: true })
  },
  back() {
    navigateRef?.(-1)
  },
  get location() {
    return window.location
  },
}

export default history
