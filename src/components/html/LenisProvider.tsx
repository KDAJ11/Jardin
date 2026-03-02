import { type ReactNode } from 'react'
import { ReactLenis, useLenis } from 'lenis/react'
import { useFrame } from '@react-three/fiber'
import { useScrollStore } from '../../store/scroll'

// LenisFrameDriver must live INSIDE <Canvas> because useFrame can only be called
// inside a Canvas descendant. App.tsx / SceneRoot.tsx renders this inside <Canvas>.
// It drives lenis.raf() on the same RAF tick as r3f rendering — one RAF loop total.
// useLenis() with no arguments returns the lenis instance without subscribing to scroll.
export function LenisFrameDriver() {
  const lenis = useLenis()
  useFrame(() => {
    if (lenis) lenis.raf(performance.now())
  })
  return null
}

// ScrollSubscriber writes scroll position to Zustand via getState() — NOT React state.
// getState() is the Zustand escape hatch for write-only access inside event callbacks.
// This means ZERO React re-renders on scroll — just an atomic store value update.
function ScrollSubscriber() {
  useLenis(({ scroll, progress }: { scroll: number; progress: number }) => {
    useScrollStore.getState().setScroll(scroll, progress)
  })
  return null
}

interface LenisProviderProps {
  children: ReactNode
}

// LenisProvider wraps the entire app in <ReactLenis root>.
// autoRaf: false is CRITICAL — without it, Lenis creates its own RAF loop that competes
// with r3f's loop, causing scroll jitter and dropped frames. The r3f useFrame hook
// (via LenisFrameDriver inside Canvas) is the single RAF authority for the page.
//
// Lenis config locked from CONTEXT.md:
//   lerp: 0.08       — slower than default 0.1 for luxury momentum feel
//   duration: 1.2    — slightly longer deceleration curve
//   easing: exponential decay — feels like high-mass object decelerating naturally
//
// Architecture pattern for this project (canonical):
//   <LenisProvider> (HTML wrapper)
//     └─ <Canvas>
//         └─ <LenisFrameDriver>  ← imports this, calls lenis.raf() via useFrame
//   useLenis() is accessible from anywhere inside LenisProvider tree, including Canvas
export function LenisProvider({ children }: LenisProviderProps) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.08,
        duration: 1.2,
        autoRaf: false, // CRITICAL: r3f useFrame drives the RAF, not Lenis
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      }}
    >
      <ScrollSubscriber />
      {children}
    </ReactLenis>
  )
}
