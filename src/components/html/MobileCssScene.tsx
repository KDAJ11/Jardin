import { useEffect } from 'react'

// MobileCssScene — scroll-aware mobile experience for tier === 'static'.
//
// Architecture:
//   - Single scroll event listener (passive) writes --mobile-scroll (0.0–1.0)
//     to document.documentElement as a CSS custom property.
//   - No JavaScript per-frame work, no RAF, no animation library.
//   - CSS transforms reference --mobile-scroll via calc() to produce parallax.
//   - 5 sections × 100vh = 500vh total scroll space.
//   - Background glow orb drifts diagonally based on --mobile-scroll offset.
//
// This replaces CssFallback in the static tier.
// CssFallback is retained for WebGL context loss recovery (Phase 5)
// and prefers-reduced-motion static state.
export function MobileCssScene() {
  useEffect(() => {
    // Compute total scrollable distance. Must be computed inside handler
    // because layout may shift after mount.
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      const progress = total > 0
        ? Math.min(1, Math.max(0, window.scrollY / total))
        : 0
      document.documentElement.style.setProperty('--mobile-scroll', String(progress))
    }

    // Set initial value on mount so orb position is correct before scroll
    handleScroll()

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      // Clean up custom property on unmount so it does not persist
      // if tier switches (e.g. WebGL context recovered in Phase 5)
      document.documentElement.style.removeProperty('--mobile-scroll')
    }
  }, [])

  return (
    <div className="mobile-scene">
      {/* Gradient background — breathes slowly, glow orb drifts with scroll */}
      <div className="mobile-scene__bg" />

      <div className="mobile-scene__content">

        <section className="mobile-scene__panel mobile-scene__panel--hero">
          <p className="mobile-scene__label">Victoria Island · Lagos</p>
          <h1 className="mobile-scene__title">JARDIN</h1>
          <p className="mobile-scene__sub">A new world opens<br />June 2026</p>
        </section>

        <section className="mobile-scene__panel mobile-scene__panel--restaurant">
          <p className="mobile-scene__label">Restaurant</p>
          <h2 className="mobile-scene__title">The Garden<br />Table</h2>
          <p className="mobile-scene__sub">Where cuisine meets<br />the canopy</p>
        </section>

        <section className="mobile-scene__panel mobile-scene__panel--spa">
          <p className="mobile-scene__label">Spa &amp; Wellness</p>
          <h2 className="mobile-scene__title">Still</h2>
          <p className="mobile-scene__sub">Restore, breathe,<br />return</p>
        </section>

        <section className="mobile-scene__panel mobile-scene__panel--events">
          <p className="mobile-scene__label">Event Centre</p>
          <h2 className="mobile-scene__title">Gather<br />in Style</h2>
          <p className="mobile-scene__sub">Every occasion elevated</p>
        </section>

        <section className="mobile-scene__panel mobile-scene__panel--rooftop">
          <p className="mobile-scene__label">Rooftop</p>
          <h2 className="mobile-scene__title">Above<br />the City</h2>
          <p className="mobile-scene__sub">Lagos from the sky</p>
        </section>

      </div>
    </div>
  )
}
