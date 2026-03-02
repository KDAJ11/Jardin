import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute, PointsMaterial, Points } from 'three'
import { useExperienceTier } from '../../hooks/useExperienceTier'
import { useScrollStore } from '../../store/scroll'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// HeroParticlesInner — only mounts when tier === 'full'
// 500 ambient dust-mote points distributed in the hero zone (Z: 13–18)
// Particles drift slowly via sin-based per-index offset applied each frame.
// Opacity fades to 0 as the user scrolls past the hero section.
function HeroParticlesInner() {
  const reducedMotion = useReducedMotion()

  // -------------------------------------------------------------------------
  // Geometry — 500 points spread across the hero volume
  // -------------------------------------------------------------------------
  const geo = useMemo(() => {
    const COUNT = 500
    const positions = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 8   // X: -4 to +4
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5   // Y: -2.5 to +2.5
      positions[i * 3 + 2] = 13 + Math.random() * 5       // Z: 13 to 18
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(positions, 3))
    return g
  }, [])

  // Dispose geometry on unmount to prevent memory growth
  useEffect(() => () => { geo.dispose() }, [geo])

  // -------------------------------------------------------------------------
  // Material — tiny warm-cream dots at low opacity
  // -------------------------------------------------------------------------
  const mat = useMemo(() => new PointsMaterial({
    size: 0.035,
    color: '#f2ede4',      // --color-ivory: warm cream ambient tone
    transparent: true,
    opacity: 0.32,
    sizeAttenuation: true,
    depthWrite: false,     // prevents sorting artifacts against dark background
  }), [])

  // Dispose material on unmount
  useEffect(() => () => { mat.dispose() }, [mat])

  // -------------------------------------------------------------------------
  // Animation refs
  // -------------------------------------------------------------------------
  const basePositions = useRef<Float32Array | null>(null)
  const pointsRef = useRef<Points>(null)

  // -------------------------------------------------------------------------
  // Per-frame drift animation + scroll-opacity fade
  // -------------------------------------------------------------------------
  useFrame(({ clock }) => {
    if (reducedMotion) return  // freeze all animation for accessibility
    const posAttr = geo.attributes.position
    const arr = posAttr.array as Float32Array

    // Snapshot base positions on first frame so drift is relative to initial layout
    if (!basePositions.current) {
      basePositions.current = arr.slice()
    }
    const base = basePositions.current
    const t = clock.getElapsedTime()
    const COUNT = arr.length / 3

    // Slow sin-drift: period ~42s on Y (barely perceptible), ~79s on X
    // Amplitude: 0.08 Y / 0.04 X — contributes to "alive" feel without motion sickness
    for (let i = 0; i < COUNT; i++) {
      arr[i * 3]     = base[i * 3]     + Math.sin(t * 0.08 + i * 0.12) * 0.04
      arr[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.15 + i * 0.05) * 0.08
      // Z unchanged — depth stays fixed per particle
    }
    posAttr.needsUpdate = true

    // Fade opacity as user scrolls away from hero section
    // heroPresence reaches 0 at scrollProgress = 0.25 (hero scroll end is 0.20)
    const scrollProgress = useScrollStore.getState().scrollProgress
    const heroPresence = Math.max(0, 1 - scrollProgress / 0.25)
    mat.opacity = 0.32 * heroPresence
  })

  return <points ref={pointsRef} geometry={geo} material={mat} />
}

// -------------------------------------------------------------------------
// HeroParticles — GPU tier guard
// Returns null immediately for 'reduced' or 'static' tiers.
// Only mounts HeroParticlesInner when tier === 'full'.
// -------------------------------------------------------------------------
export function HeroParticles() {
  const tier = useExperienceTier()
  if (tier !== 'full') return null
  return <HeroParticlesInner />
}
