// HeroOverlay — hero section HTML overlay.
// Positioned to fill the first 100vh of scroll space.
// z-index sits naturally above the fixed canvas (inherited from HTML overlay wrapper).
// No reveal animation — hero is above the fold and visible immediately on page load.

import { CountdownTimer } from '../CountdownTimer'

export function HeroOverlay() {
  return (
    <section className="section-panel section-panel--hero">
      <p className="hero-overlay__label">Victoria Island · Lagos</p>
      <h1 className="hero-overlay__wordmark">Jardin</h1>
      <p className="hero-overlay__sub">Opening June 2026</p>
      {/* Countdown timer — D/H/M to launch, WAT (UTC+1) */}
      <div style={{ marginTop: '2.5rem' }}>
        <CountdownTimer />
      </div>
    </section>
  )
}
