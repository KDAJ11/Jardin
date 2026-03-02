import { useState, useEffect } from 'react'

// useReducedMotion — reads the OS prefers-reduced-motion accessibility setting.
//
// Returns true if the user has requested reduced motion via their OS accessibility settings.
// Used as a defensive guard inside canvas components: if somehow the Canvas is mounted for
// a reduced-motion user (e.g., tier='reduced' with a future code path), useFrame animation
// ticks are frozen so the user's preference is respected at the GPU level.
//
// Implementation notes:
// - Reads matchMedia on mount (synchronous initial state)
// - Listens for runtime changes (user changes OS setting while page is open)
// - Returns false on SSR (no window) — safe default
// - This hook is lightweight: one matchMedia query, one event listener

export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return reducedMotion
}
