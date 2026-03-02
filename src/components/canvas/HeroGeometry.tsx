import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { LatheGeometry, MeshStandardMaterial, Vector2, Mesh } from 'three'
import { useScrollStore } from '../../store/scroll'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// buildLeafGeometry — constructs a botanical leaf silhouette using LatheGeometry.
// The 2D profile describes the right-side outline of a leaf: narrow stem tip at
// the bottom, widening to the equator, then tapering to the leaf tip at the top.
// phiLength: Math.PI gives a half-rotation (180°) producing a flat, leaf-like form
// rather than a fully revolved solid.
function buildLeafGeometry(): LatheGeometry {
  const points = [
    new Vector2(0, -0.8),    // stem tip
    new Vector2(0.15, -0.4), // lower body
    new Vector2(0.28, 0),    // widest point (equator)
    new Vector2(0.22, 0.3),  // upper body
    new Vector2(0.1, 0.6),   // upper taper
    new Vector2(0, 0.8),     // leaf tip
  ]
  // 8 segments — sufficient detail without heavy vertex count per leaf
  return new LatheGeometry(points, 8, 0, Math.PI)
}

// LEAF_CONFIGS — 7 botanical leaves arranged in a loose orbital cluster at Z≈15.
// Each entry defines:
//   pos   — world position [x, y, z]
//   rot   — initial Euler rotation [x, y, z] in radians
//   scale — uniform scale factor
//   speed — vertical bob frequency multiplier
//   phase — sine wave phase offset ensuring each leaf bobs independently
const LEAF_CONFIGS = [
  { pos: [-1.2,  0.3, 15.4], rot: [0.3,  0.1,  0.2],  scale: 0.9,  speed: 0.4,  phase: 0   },
  { pos: [ 1.0, -0.5, 14.8], rot: [-0.2, 0.8, -0.1],  scale: 0.7,  speed: 0.35, phase: 1.1 },
  { pos: [-0.3,  0.8, 15.6], rot: [0.5, -0.3,  0.4],  scale: 1.1,  speed: 0.45, phase: 2.2 },
  { pos: [ 0.8,  0.6, 14.5], rot: [-0.1, 0.5,  0.3],  scale: 0.85, speed: 0.38, phase: 3.3 },
  { pos: [-1.5, -0.4, 15.2], rot: [0.2, -0.6, -0.2],  scale: 0.75, speed: 0.42, phase: 0.7 },
  { pos: [ 0.2,  1.0, 14.9], rot: [0.6,  0.2, -0.3],  scale: 0.95, speed: 0.36, phase: 4.4 },
  { pos: [-0.6, -0.9, 15.5], rot: [-0.4, -0.2, 0.5],  scale: 1.0,  speed: 0.4,  phase: 1.8 },
]

export function HeroGeometry() {
  const reducedMotion = useReducedMotion()

  // Single shared LatheGeometry — all 7 leaves reuse the same geometry instance.
  // This keeps draw call geometry tight and disposal straightforward.
  const leafGeo = useMemo(() => buildLeafGeometry(), [])
  useEffect(() => () => { leafGeo.dispose() }, [leafGeo])

  // Per-leaf materials: slight color variation across the sage-to-forest spectrum.
  // One gold accent leaf (#c9a96e) for a single warm highlight in the cluster.
  // All disposed in a single cleanup covering the whole array.
  const materials = useMemo(() => [
    new MeshStandardMaterial({ color: '#3d5c41', roughness: 0.8,  metalness: 0.05 }),
    new MeshStandardMaterial({ color: '#1c2e1e', roughness: 0.85, metalness: 0.0  }),
    new MeshStandardMaterial({ color: '#4a6e4e', roughness: 0.75, metalness: 0.05 }),
    new MeshStandardMaterial({ color: '#3d5c41', roughness: 0.8,  metalness: 0.0  }),
    new MeshStandardMaterial({ color: '#2a4a2e', roughness: 0.9,  metalness: 0.0  }),
    new MeshStandardMaterial({ color: '#c9a96e', roughness: 0.7,  metalness: 0.1  }), // gold accent
    new MeshStandardMaterial({ color: '#3d5c41', roughness: 0.8,  metalness: 0.05 }),
  ], [])
  useEffect(() => () => { materials.forEach(m => m.dispose()) }, [materials])

  // Refs for all 7 mesh instances — direct DOM-style mutation in useFrame,
  // no React state, no re-renders on every animation tick.
  const meshRefs = useRef<(Mesh | null)[]>(Array(7).fill(null))

  useFrame(({ clock }) => {
    if (reducedMotion) return  // freeze all animation for accessibility
    const t = clock.getElapsedTime()
    const scrollProgress = useScrollStore.getState().scrollProgress

    // heroPresence: 1.0 at scroll=0, fades to 0 as user scrolls past hero zone.
    // Uses 0.3 as the denominator — gives a gradual fade starting as soon as user
    // begins scrolling, reaching fully hidden by scroll progress 0.3 (30% through).
    const heroPresence = Math.max(0, 1 - scrollProgress / 0.3)

    LEAF_CONFIGS.forEach((cfg, i) => {
      const mesh = meshRefs.current[i]
      if (!mesh) return

      // Vertical bob: slow sine wave with per-leaf phase so each leaf moves individually
      const bob = Math.sin(t * cfg.speed + cfg.phase) * 0.06

      // Y-axis rotation: alternating direction per leaf for organic feel
      mesh.rotation.y = cfg.rot[1] + t * 0.05 * (i % 2 === 0 ? 1 : -1)
      // X and Z rotations stay at their initial values — only Y revolves
      mesh.rotation.x = cfg.rot[0]
      mesh.rotation.z = cfg.rot[2]

      // Position: apply vertical bob on Y, XZ stay at base config values
      mesh.position.set(
        cfg.pos[0],
        cfg.pos[1] + bob,
        cfg.pos[2]
      )

      // Scale: leaves subtly shrink as user scrolls away from hero.
      // Range: cfg.scale * 0.85 (fully scrolled away) to cfg.scale * 1.0 (hero active).
      const s = cfg.scale * (0.85 + 0.15 * heroPresence)
      mesh.scale.setScalar(s)
    })
  })

  return (
    <>
      {LEAF_CONFIGS.map((cfg, i) => (
        <mesh
          key={i}
          ref={(el) => { meshRefs.current[i] = el }}
          geometry={leafGeo}
          material={materials[i]}
          position={cfg.pos as [number, number, number]}
          rotation={cfg.rot as [number, number, number]}
          scale={cfg.scale}
        />
      ))}
    </>
  )
}
