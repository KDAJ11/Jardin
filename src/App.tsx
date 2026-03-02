import { useExperienceTier } from './hooks/useExperienceTier'
import { SceneRoot } from './components/canvas/SceneRoot'
import { CssFallback } from './components/html/CssFallback'

export default function App() {
  const tier = useExperienceTier()

  return (
    <>
      {/* Fixed 3D canvas — behind everything, pointer-events none */}
      {tier !== 'static' && (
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
      )}

      {/* HTML overlay — normal document flow, above canvas */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {tier === 'static' ? (
          <CssFallback />
        ) : (
          // Plan 03 adds LenisProvider + content here
          <div
            style={{
              minHeight: '400vh',
              color: '#f2ede4',
              padding: '2rem',
              fontFamily: '"Cormorant Garamond", serif',
            }}
          >
            <h1 style={{ fontSize: 'var(--type-display)', fontWeight: 300, letterSpacing: '0.4em' }}>
              JARDIN
            </h1>
          </div>
        )}
      </div>
    </>
  )
}
