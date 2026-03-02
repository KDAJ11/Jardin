// SceneLighting — scroll-aware lighting that interpolates between section light states.
//
// Architecture:
//   - Two main lights: ambient fill + key directional (both color-interpolated per scroll)
//   - One static secondary fill from below-right (forest green, constant — no interpolation)
//   - Color objects pre-allocated via useMemo — NEVER create new Color() inside useFrame
//   - Light refs mutated directly in useFrame — never React state
//
// Lerp is intentionally slightly faster than CameraRig (0.04 vs 0.05) so lighting
// arrives at the destination colour just before the camera does — keeps atmosphere
// in sync with composition.
//
// castShadow is false on all lights — shadows are Phase 5 scope.

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, AmbientLight, DirectionalLight } from 'three'
import { useScrollStore } from '../../store/scroll'
import { SECTION_CONFIGS } from './SceneSection'

// Lerp factor for light colour transitions.
// 0.04 is slightly faster than CameraRig's 0.05 so lighting leads the camera slightly.
const LIGHT_LERP = 0.04

export function SceneLighting() {
  const ambientRef = useRef<AmbientLight>(null)
  const dirRef = useRef<DirectionalLight>(null)

  // Pre-allocate Color objects once — mutated each frame via lerp/copy.
  // Using useMemo ensures these are created once per component mount, not per render.
  const currentAmbient = useMemo(() => new Color(SECTION_CONFIGS[0].lightColor), [])
  const currentAccent  = useMemo(() => new Color(SECTION_CONFIGS[0].accentColor), [])
  const targetAmbient  = useMemo(() => new Color(SECTION_CONFIGS[0].lightColor), [])
  const targetAccent   = useMemo(() => new Color(SECTION_CONFIGS[0].accentColor), [])

  useFrame(() => {
    const progress = useScrollStore.getState().scrollProgress

    // Find the active section for this scroll position.
    // Falls back to last section if progress > last scrollEnd (e.g. at exactly 1.0).
    const activeSection =
      SECTION_CONFIGS.find(
        (s) => progress >= s.scrollStart && progress <= s.scrollEnd
      ) ?? SECTION_CONFIGS[SECTION_CONFIGS.length - 1]

    // Update target colours from active section — no allocation, just setting RGB values
    targetAmbient.set(activeSection.lightColor)
    targetAccent.set(activeSection.accentColor)

    // Lerp current colours toward target — mutates in place
    currentAmbient.lerp(targetAmbient, LIGHT_LERP)
    currentAccent.lerp(targetAccent, LIGHT_LERP)

    // Apply to lights via refs — direct mutation, not React state
    if (ambientRef.current) {
      ambientRef.current.color.copy(currentAmbient)
    }
    if (dirRef.current) {
      dirRef.current.color.copy(currentAccent)
    }
  })

  return (
    <>
      {/* Ambient fill — sets overall scene darkness and colour temperature.
          Intensity 0.6 gives enough fill to read wireframes without washing out colour. */}
      <ambientLight ref={ambientRef} intensity={0.6} />

      {/* Key directional light — positioned above-left, aimed down toward scene.
          Position is fixed; only colour shifts per section. */}
      <directionalLight
        ref={dirRef}
        intensity={1.2}
        position={[5, 10, 8]}
        castShadow={false}
      />

      {/* Secondary fill from below-right — subtle forest green constant accent.
          Warms up shadows slightly without competing with the per-section colour identity.
          No ref needed — colour is static, never interpolated. */}
      <directionalLight
        color="#1c2e1e"
        intensity={0.3}
        position={[-3, -2, -5]}
      />
    </>
  )
}
