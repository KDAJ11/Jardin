export function CssFallback() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'linear-gradient(160deg, #1c2e1e 0%, #0a0d0a 60%, #111811 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Slow-moving radial gold glow — pure CSS, 8s infinite */}
      <div className="css-fallback__glow" />

      {/* Centered wordmark + tagline */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <h1
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontWeight: 300,
            fontSize: 'clamp(3.5rem, 8vw, 7rem)',
            color: '#f2ede4',
            letterSpacing: '0.4em',
            textTransform: 'uppercase',
            margin: 0,
          }}
        >
          JARDIN
        </h1>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 300,
            fontSize: '0.75rem',
            color: 'rgba(242, 237, 228, 0.6)',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            marginTop: '1rem',
          }}
        >
          Victoria Island · Lagos
        </p>
      </div>
    </div>
  )
}
