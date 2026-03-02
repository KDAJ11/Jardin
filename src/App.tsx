import { useState } from 'react'
import { useExperienceTier } from './hooks/useExperienceTier'
import { LenisProvider } from './components/html/LenisProvider'
import { SceneRoot } from './components/canvas/SceneRoot'
import { CssFallback } from './components/html/CssFallback'
import { CustomCursor } from './components/html/CustomCursor'
import { Preloader } from './components/html/Preloader'

// App — fully wired Phase 1 entry point.
//
// Component tree (full / reduced tier):
//   <LenisProvider>           ← ReactLenis root, autoRaf: false; provides useLenis() context
//     <CustomCursor />        ← desktop cursor ring + dot, fixed position, always on top
//     <Preloader />           ← shown until animation completes (~2.8s), z-index: 10000
//     [canvas wrapper div]    ← position: fixed, z-index: 0, pointer-events: none
//       <SceneRoot>           ← r3f Canvas, LenisRAFDriver inside, DPR capped 1.5
//     [HTML overlay div]      ← position: relative, z-index: 1
//       {/* Phase 2 adds scroll sections here */}
//
// Static tier (prefers-reduced-motion or Tier 0 GPU):
//   <CustomCursor />
//   <Preloader />
//   <CssFallback />           ← luxury CSS-only experience, no canvas
//
// Preloader state:
//   showPreloader starts true — Preloader renders above all content at z-index: 10000.
//   Preloader.onComplete fires at ~2.8s → setShowPreloader(false) → Preloader unmounts.
//   Content was visible beneath the preloader the whole time — no separate reveal needed.
export default function App() {
  const tier = useExperienceTier()
  const [showPreloader, setShowPreloader] = useState(true)

  // Static tier — CSS-only luxury experience, no Lenis / Canvas needed
  if (tier === 'static') {
    return (
      <>
        <CustomCursor />
        {showPreloader && (
          <Preloader onComplete={() => setShowPreloader(false)} />
        )}
        <CssFallback />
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
        <SceneRoot />
      </div>

      {/* HTML overlay — normal document flow, above canvas (z-index: 1) */}
      <div style={{ position: 'relative', zIndex: 1, minHeight: '400vh' }}>
        {/*
          Phase 2 adds 3D scene sections here.
          Phase 3 adds HTML overlay sections (hero copy, navigation, etc.).
          Phase 4 adds waitlist form, countdown timer, copywriting.
          For Phase 1: placeholder heading + 400vh scroll space confirms Lenis is working.
        */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            color: '#f2ede4',
          }}
        >
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontWeight: 300,
              fontSize: 'clamp(3.5rem, 8vw, 7rem)',
              letterSpacing: '0.4em',
              textTransform: 'uppercase',
            }}
          >
            JARDIN
          </h1>
        </div>
      </div>
    </LenisProvider>
  )
}
