import { Canvas } from '@react-three/fiber'
import { useCallback, useState } from 'react'
import { useExperienceTier } from '../../hooks/useExperienceTier'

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
      {/* Phase 2+ adds scene content here */}
    </Canvas>
  )
}
