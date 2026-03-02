import { useEffect, useState } from 'react'

interface PreloaderProps {
  onComplete: () => void
}

// Preloader — first brand moment for every visitor.
// Shows the JARDIN wordmark animating in on a --color-void (#0a0d0a) background.
// Phase 1 uses a CSS stroke-dashoffset animation on a <tspan> as a practical placeholder.
// Final implementation should replace the <text>/<tspan> with <path> data exported from
// Figma once the Cormorant Garamond Light letterforms are finalized as vector paths.
//
// Timeline:
//   0ms    → 'drawing' phase begins (stroke-dashoffset animation plays via CSS)
//   1800ms → 'holding' phase: wordmark is fully drawn, sub-text appears
//   2200ms → 'fading' phase: entire overlay fades to opacity 0 over 600ms
//   2800ms → 'done': component returns null, onComplete fires to unmount from App
export function Preloader({ onComplete }: PreloaderProps) {
  const [phase, setPhase] = useState<'drawing' | 'holding' | 'fading' | 'done'>('drawing')

  useEffect(() => {
    // Wordmark draw animation completes at ~1.8s
    const holdTimer = setTimeout(() => setPhase('holding'), 1800)
    // Sub-text visible during hold; fade-out starts at 2.2s
    const fadeTimer = setTimeout(() => setPhase('fading'), 2200)
    // Unmount at 2.8s (600ms fade duration)
    const doneTimer = setTimeout(() => {
      setPhase('done')
      onComplete()
    }, 2800)

    return () => {
      clearTimeout(holdTimer)
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
    }
  }, [onComplete])

  if (phase === 'done') return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#0a0d0a', // --color-void
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        opacity: phase === 'fading' ? 0 : 1,
        transition: phase === 'fading' ? 'opacity 600ms ease' : 'none',
        pointerEvents: 'none', // never blocks interaction with content beneath
      }}
      aria-hidden="true"
      role="presentation"
    >
      {/*
        JARDIN SVG wordmark — stroke-dashoffset letter-draw animation.
        Phase 1 placeholder: a single <tspan> with stroke-dashoffset animation.
        The ink-flow feel comes from the stroke drawing in over 1.5s on the text outline.
        Replace the <text>/<tspan> with <path> elements from Figma when vector assets are ready.
      */}
      <svg
        viewBox="0 0 480 80"
        width="480"
        height="80"
        style={{ overflow: 'visible', maxWidth: '80vw' }}
        aria-label="JARDIN"
      >
        <defs>
          <style>{`
            @keyframes letter-draw {
              to { stroke-dashoffset: 0; }
            }

            .jardin-stroke {
              stroke: #f2ede4;
              stroke-width: 0.5px;
              fill: none;
              stroke-dasharray: 1200;
              stroke-dashoffset: 1200;
              animation: letter-draw 1.5s ease-in-out forwards;
            }

            .jardin-fill {
              fill: #f2ede4;
              opacity: 0;
              animation: letter-draw 0.01s 1.5s forwards;
            }
          `}</style>
        </defs>

        {/*
          Stroke layer — draws the letterform outlines (ink-flow effect).
          Fill layer — appears after stroke completes to give solid letterforms.
        */}
        <text
          x="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          y="50%"
          className="jardin-stroke"
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontWeight: 300,
            fontSize: '64px',
            letterSpacing: '0.4em',
            textTransform: 'uppercase',
          }}
        >
          JARDIN
        </text>
        <text
          x="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          y="50%"
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontWeight: 300,
            fontSize: '64px',
            letterSpacing: '0.4em',
            fill: '#f2ede4',
            opacity: phase === 'drawing' ? 0 : 1,
            transition: 'opacity 300ms ease',
          }}
        >
          JARDIN
        </text>
      </svg>

      {/* Sub-text — fades in after wordmark draw completes, 0.2s delay */}
      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontWeight: 300,
          fontSize: '0.75rem',
          color: 'rgba(242, 237, 228, 0.8)',
          letterSpacing: '0.6em',
          textTransform: 'uppercase',
          marginTop: '1.5rem',
          opacity: phase === 'drawing' ? 0 : 1,
          transition: 'opacity 600ms ease 0.2s',
        }}
      >
        Victoria Island · Lagos
      </p>
    </div>
  )
}
