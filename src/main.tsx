import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/inter/300.css'
import '@fontsource/inter/400.css'
import './styles/globals.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { getGPUTier } from '@pmndrs/detect-gpu'
import { useExperienceStore, type ExperienceTier } from './store/experience'
import App from './App'

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

;(async () => {
  const webglAvailable = isWebGLAvailable()
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let tier: ExperienceTier = 'static'

  if (webglAvailable && !prefersReduced) {
    try {
      // Self-host benchmarks to avoid CDN latency (see public/benchmarks/)
      const gpuTier = await getGPUTier({ benchmarksURL: '/benchmarks' })

      if (gpuTier.tier >= 2) {
        tier = 'full'
      } else if (gpuTier.tier === 1) {
        tier = 'reduced'
      } else {
        tier = 'static' // tier 0
      }
    } catch {
      // GPU detection failed — fall back to reduced (WebGL is available, just can't benchmark)
      tier = 'reduced'
    }
  }

  // Write to Zustand BEFORE React mounts — no loading state needed
  useExperienceStore.getState().setTier(tier)

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
})()
