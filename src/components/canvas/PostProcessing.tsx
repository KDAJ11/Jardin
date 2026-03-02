import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

// PostProcessing — cinematic effects for the full GPU tier only.
//
// Bloom: makes emissive surfaces glow beyond their bounds.
//   luminanceThreshold 0.85 — only very bright surfaces bloom, avoids washing out the dark scene.
//   luminanceSmoothing 0.9  — soft knee, no hard clip.
//   intensity 0.4           — subtle; this is luxury, not a music video.
//   mipmapBlur true         — higher-quality glow using MipMap pyramid (cheaper than full-res ping-pong).
//
// Vignette: darkens frame edges, forces focal attention to centre.
//   offset 0.5              — vignette starts halfway in from the edge.
//   darkness 0.6            — dark but not crushing; readable at all scroll positions.
//   blendFunction NORMAL    — composites on top without colour shift.
//
// This component is ONLY mounted when tier === 'full' (see SceneRoot.tsx).
// DO NOT add a tier guard here — the guard belongs at the mount site (SceneRoot).
// This keeps PostProcessing a pure presentational component, testable in isolation.

export function PostProcessing() {
  return (
    <EffectComposer>
      <Bloom
        luminanceThreshold={0.85}
        luminanceSmoothing={0.9}
        intensity={0.4}
        mipmapBlur
      />
      <Vignette
        offset={0.5}
        darkness={0.6}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  )
}
