import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, Vector3 } from 'three'
import { useScrollStore } from '../../store/scroll'

// Control points — camera path through the 5 section compositions.
// Z values align with SECTION_CONFIGS Z positions so the camera
// arrives AT each section as scroll reaches that section's midpoint.
// Y varies for cinematic framing: high at hero/spa, low at rooftop.
// X drifts gently ±1 for parallax depth without wide arc sweeps.
const CONTROL_POINTS = [
  new Vector3(0,    2.5,  18),  // 0.0 — hero approach (camera ahead of z=15)
  new Vector3(-1,   2,     6),  // 0.25 — restaurant (aligns to z=6)
  new Vector3(0,    3,    -3),  // 0.5  — spa (aligns to z=-3)
  new Vector3(1,    2,   -10),  // 0.75 — events (aligns to z=-10)
  new Vector3(0,    1.5, -16),  // 1.0  — rooftop (aligns to z=-16)
]

// Module-scope curve avoids recreation on every render — same instance for the component's lifetime.
const CURVE = new CatmullRomCurve3(CONTROL_POINTS, false, 'catmullrom', 0.5)

// Lerp factor: 0.08 gives a crisper but still luxurious lag behind scroll input.
// Raised from 0.05 (Phase 2) per Phase 3 art direction — real geometry benefits
// from slightly snappier transitions to keep section compositions legible.
const LERP_FACTOR = 0.08

export function CameraRig() {
  const { camera } = useThree()
  const currentT = useRef(0)
  const lookAtTarget = useRef(new Vector3())

  useFrame(() => {
    const progress = useScrollStore.getState().scrollProgress

    // Smooth lerp toward scroll target — same luxury feel as Lenis
    currentT.current += (progress - currentT.current) * LERP_FACTOR

    // Clamp to valid curve range
    const t = Math.max(0, Math.min(1, currentT.current))

    // Move camera to point on curve
    const point = CURVE.getPoint(t)
    camera.position.copy(point)

    // Look toward the next point on the curve (0.01 ahead, clamped at 0.99)
    // This keeps the camera oriented forward along the path at all times.
    const lookAheadT = Math.min(t + 0.01, 0.99)
    CURVE.getPoint(lookAheadT, lookAtTarget.current)
    camera.lookAt(lookAtTarget.current)
  })

  return null
}
