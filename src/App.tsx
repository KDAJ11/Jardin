import { useState } from 'react'
import { useExperienceTier } from './hooks/useExperienceTier'
import { LenisProvider } from './components/html/LenisProvider'
import { SceneRoot } from './components/canvas/SceneRoot'
import { CssFallback } from './components/html/CssFallback'
import { CustomCursor } from './components/html/CustomCursor'
import { MobileCssScene } from './components/html/MobileCssScene'
import { Preloader } from './components/html/Preloader'
import { SectionOverlay } from './components/html/sections/SectionOverlay'
import { FloatingCTA } from './components/html/FloatingCTA'

// App — fully wired Phase 5 entry point.
//
// Component tree (full / reduced tier):
//   <LenisProvider>           ← ReactLenis root, autoRaf: false; provides useLenis() context
//     <CustomCursor />        ← desktop cursor ring + dot, fixed position, always on top
//     <Preloader />           ← shown until animation completes (~2.8s), z-index: 10000
//     <FloatingCTA />         ← position: fixed, z-index: 50, visible at all scroll positions
//     [canvas wrapper div]    ← position: fixed, z-index: 0, pointer-events: none
//       {contextLost
//         ? <CssFallback />   ← shown when WebGL context is lost; same fixed container, no layout shift
//         : <SceneRoot />     ← r3f Canvas, LenisRAFDriver inside, DPR capped 1.5, PostProcessing on full tier
//       }
//     [HTML overlay div]      ← position: relative, z-index: 1
//       <SectionOverlay />    ← hero + 4 pillar cards + waitlist form (#section-waitlist)
//
// Static tier (prefers-reduced-motion or Tier 0 GPU):
//   <CustomCursor />
//   <Preloader />
//   <FloatingCTA />           ← mobile visitors can also join the waitlist
//   <MobileCssScene />        ← scroll-aware 5-section mobile experience, no canvas
//
// Preloader state:
//   showPreloader starts true — Preloader renders above all content at z-index: 10000.
//   Preloader.onComplete fires at ~2.8s → setShowPreloader(false) → Preloader unmounts.
//   Content was visible beneath the preloader the whole time — no separate reveal needed.
//
// FloatingCTA placement:
//   Placed as a direct child of LenisProvider, BEFORE the canvas wrapper div,
//   so it is never nested inside a position: relative container that would confine
//   its z-index stacking context. z-index: 50 is set in floating.css.
//
// Context loss recovery:
//   contextLost starts false. When SceneRoot fires onContextLost, App sets contextLost true.
//   SceneRoot is unmounted (prevents Three.js errors on dead context subsequent frames).
//   CssFallback renders inside the same fixed canvas wrapper — same visual slot, no layout shift.
//   Simulate loss: canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
export default function App() {
  const tier = useExperienceTier()
  const [showPreloader, setShowPreloader] = useState(true)
  const [contextLost, setContextLost] = useState(false)

  // Static tier — scroll-aware mobile experience, no Lenis / Canvas needed
  if (tier === 'static') {
    return (
      <>
        <CustomCursor />
        {showPreloader && (
          <Preloader onComplete={() => setShowPreloader(false)} />
        )}
        {/* FloatingCTA in static tier — mobile visitors can also join the waitlist */}
        <FloatingCTA />
        <MobileCssScene />
      </>
    )
  }

  // Full or reduced tier — Canvas + smooth scroll + HTML overlay
  return (
    <LenisProvider>
      {/* Custom cursor — desktop only, position: fixed, mix-blend-mode: difference */}
      <CustomCursor />

      {/* Preloader — first brand moment; fades out over 600ms then unmounts */}
      {showPreloader && (
        <Preloader onComplete={() => setShowPreloader(false)} />
      )}

      {/* FloatingCTA — position: fixed, z-index: 50, visible at all scroll positions */}
      <FloatingCTA />

      {/* Fixed 3D canvas — behind all HTML content, pointer-events none */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        {contextLost
          ? <CssFallback />
          : <SceneRoot onContextLost={() => setContextLost(true)} />
        }
      </div>

      {/* HTML overlay — normal document flow, above canvas (z-index: 1) */}
      {/* minHeight: '100vh' — SectionOverlay's five 100vh panels + waitlist drive scroll length */}
      <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
        <SectionOverlay />
      </div>
    </LenisProvider>
  )
}
