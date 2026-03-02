import { Canvas, useFrame } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLenis } from 'lenis/react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { useExperienceTier } from '../../hooks/useExperienceTier'
import { useMemoryGuard } from '../../hooks/useMemoryGuard'
import { CameraRig } from './CameraRig'
import { SceneSections } from './SceneSection'
import { SceneLighting } from './SceneLighting'

// LenisRAFDriver — bridges the Lenis scroll engine with r3f's requestAnimationFrame loop.
// Must render inside <Canvas> because useFrame is only available to Canvas descendants.
// Calls lenis.raf(performance.now()) on every r3f tick — keeps Lenis in sync with 3D rendering.
// useLenis() with no arguments returns the lenis instance without subscribing to scroll events.
//
// Why this is here (not just in LenisProvider.tsx):
//   LenisFrameDriver in LenisProvider.tsx provides the same functionality when used standalone.
//   SceneRoot encapsulating its own LenisRAFDriver keeps the Canvas self-contained — it manages
//   its own RAF bridge rather than requiring the parent to inject it.
//   Either approach works; this keeps SceneRoot independent and explicit about what drives it.
function LenisRAFDriver() {
  const lenis = useLenis()
  useFrame(() => {
    if (lenis) lenis.raf(performance.now())
  })
  return null
}

// TODO Phase 3: remove DebugPath, axesHelper, gridHelper once camera path confirmed
// DebugPath renders the exact camera spline as a gold wireframe tube so the path
// is visible during development. Disposed on unmount to avoid GPU memory leaks.
function DebugPath() {
  const tubeGeometry = useMemo(() => {
    const curve = new CatmullRomCurve3([
      new Vector3(0,    2,   18),
      new Vector3(-1.5, 3,    9),
      new Vector3(0,    4,    0),
      new Vector3(1.5,  3,   -9),
      new Vector3(0,    1,  -18),
    ], false, 'catmullrom', 0.5)
    return new TubeGeometry(curve, 100, 0.05, 8, false)
  }, [])

  useEffect(() => {
    return () => { tubeGeometry.dispose() }
  }, [tubeGeometry])

  return (
    <mesh geometry={tubeGeometry}>
      <meshBasicMaterial color="#c9a96e" wireframe />
    </mesh>
  )
}

// MemoryGuard wraps useMemoryGuard so it can be rendered as a Canvas child.
// Logs renderer.info.memory every 3 seconds — dev only, no-op in production.
function MemoryGuard() {
  useMemoryGuard()
  return null
}

export function SceneRoot() {
  const tier = useExperienceTier()
  const [contextLost, setContextLost] = useState(false)

  const handleContextLost = useCallback(() => {
    setContextLost(true)
  }, [])

  if (contextLost) return null // App.tsx will fall back to CssFallback

  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{
        powerPreference: 'high-performance',
        antialias: tier === 'full',
        alpha: false,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          handleContextLost()
        })
      }}
    >
      {/*
        LenisRAFDriver drives Lenis from r3f's RAF tick.
        This ensures ONE RAF loop for both scroll and 3D rendering.
        autoRaf: false in LenisProvider is the paired setting that makes this work.
      */}
      <LenisRAFDriver />
      <CameraRig />
      <SceneLighting />
      <SceneSections />
      {/* ───── Development helpers — remove in Phase 3 ─────
          DebugPath: gold wireframe tube along camera spline
          axesHelper: X/Y/Z orientation reference
          gridHelper: ground plane reference
          MemoryGuard: logs renderer.info.memory every 3s
          ──────────────────────────────────────────────── */}
      <DebugPath />
      <axesHelper args={[5]} />
      <gridHelper args={[40, 20, '#1c2e1e', '#111811']} />
      <MemoryGuard />
    </Canvas>
  )
}
