import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, Vector3 } from 'three'
import { useScrollStore } from '../../store/scroll'

// Control points — a gentle S-curve through the scene.
// Phase 3 will tune these to match botanical art direction.
// Z travels from +18 (hero, far forward) to -18 (rooftop, far back).
// Y has a slight rise in the middle giving the camera a cinematic lift.
// X drifts left then right for visual interest.
const CONTROL_POINTS = [
  new Vector3(0,    2,   18),  // 0.0 — hero (top of page)
  new Vector3(-1.5, 3,    9),  // 0.25 — restaurant entry
  new Vector3(0,    4,    0),  // 0.5  — midpoint (spa/events)
  new Vector3(1.5,  3,   -9),  // 0.75 — events exit
  new Vector3(0,    1,  -18),  // 1.0  — rooftop (bottom of page)
]

// Module-scope curve avoids recreation on every render — same instance for the component's lifetime.
const CURVE = new CatmullRomCurve3(CONTROL_POINTS, false, 'catmullrom', 0.5)

// Lerp factor: 0.05 gives a luxurious lag behind scroll input.
// Not too fast (snap) not too slow (delayed feel).
// Phase 3 can raise to 0.08 if transitions feel sluggish against final geometry.
const LERP_FACTOR = 0.05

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
