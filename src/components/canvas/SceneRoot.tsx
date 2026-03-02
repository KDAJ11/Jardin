import { Canvas, useFrame } from '@react-three/fiber'
import { useCallback, useState } from 'react'
import { useLenis } from 'lenis/react'
import { useExperienceTier } from '../../hooks/useExperienceTier'
import { useMemoryGuard } from '../../hooks/useMemoryGuard'
import { CameraRig } from './CameraRig'
import { SceneLighting } from './SceneLighting'
import { SectionMoments } from './SectionMoments'
import { HeroGeometry } from './HeroGeometry'
import { HeroParticles } from './HeroParticles'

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
      <SectionMoments />
      <HeroGeometry />
      <HeroParticles />
      <MemoryGuard />
    </Canvas>
  )
}
