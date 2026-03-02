import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

const LOG_INTERVAL = 3 // seconds between memory readouts

/**
 * useMemoryGuard — development-only renderer memory monitor.
 *
 * Mount this inside a Canvas component. It logs renderer.info.memory
 * every 3 seconds so you can detect geometry/texture leaks during scroll testing.
 *
 * Expected stable state (no leaks):
 *   geometries: N  (does not grow across scroll passes)
 *   textures:   0  (Phase 2 has no textures yet)
 *
 * Usage: <MemoryGuard /> as a Canvas child (wraps this hook in a null-returning component)
 *
 * IMPORTANT: Only active in development (import.meta.env.DEV check).
 * In production, this hook is a no-op — no overhead.
 */
export function useMemoryGuard() {
  const { gl } = useThree()
  const elapsed = useRef(0)
  const lastGeometries = useRef(-1)

  useFrame((_, delta) => {
    if (!import.meta.env.DEV) return

    elapsed.current += delta
    if (elapsed.current < LOG_INTERVAL) return
    elapsed.current = 0

    const { geometries, textures } = gl.info.memory
    const grew = lastGeometries.current !== -1 && geometries > lastGeometries.current

    if (grew) {
      console.warn(
        `[useMemoryGuard] LEAK DETECTED — geometries grew from ${lastGeometries.current} to ${geometries}`
      )
    } else {
      console.log(`[useMemoryGuard] geometries: ${geometries} | textures: ${textures}`)
    }

    lastGeometries.current = geometries
  })
}
