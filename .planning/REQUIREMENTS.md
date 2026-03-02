# Requirements — Jardin Lagos Hype Page

## v1 Requirements

### Foundation (FOUND)

- [ ] **FOUND-01**: User sees a cinematic preloader with wordmark reveal before the page content loads
- [ ] **FOUND-02**: User experiences a custom bespoke cursor on desktop that reinforces the luxury brand
- [ ] **FOUND-03**: User experiences buttery-smooth scrolling via Lenis across all devices
- [ ] **FOUND-04**: User on a low-end or mobile device sees a graceful CSS-animated fallback instead of WebGL

### 3D Hero (HERO)

- [ ] **HERO-01**: User experiences an interactive 3D environment where camera drifts through a continuous Three.js scene as they scroll
- [ ] **HERO-02**: User sees botanical 3D elements (floating leaves, organic geometry) referencing the Jardin (garden) name
- [ ] **HERO-03**: User sees a subtle particle system (floating dust/light) providing depth and atmosphere in the 3D scene
- [ ] **HERO-04**: User on mobile sees an animated CSS gradient + typography scene that maintains the luxury feel without WebGL

### Sections (SECT)

- [ ] **SECT-01**: User experiences scroll-driven camera transitions where the camera moves through the 3D scene as they navigate between sections
- [ ] **SECT-02**: User encounters four dedicated pillar sections — Restaurant, Spa, Event Centre, Rooftop — each with its own distinct visual moment
- [ ] **SECT-03**: User sees cinematic text reveals (words, lines, images animate in) as each section enters the viewport via GSAP
- [ ] **SECT-04**: User experiences hover micro-interactions (subtle scale, glow, or parallax) on pillar cards

### Waitlist (WAIT)

- [ ] **WAIT-01**: User can submit their email to join the Jardin waitlist via a form (powered by Formspree, zero backend)
- [ ] **WAIT-02**: User sees a floating, persistent waitlist CTA button visible throughout their entire scroll journey
- [ ] **WAIT-03**: User sees a subtle countdown timer showing days/hours/minutes until the June 1, 2026 launch
- [ ] **WAIT-04**: User sees a graceful success animation confirming their waitlist submission

### Polish (PLSH)

- [ ] **PLSH-01**: User experiences post-processing effects (bloom, vignette) that elevate the 3D scene to a cinematic quality
- [ ] **PLSH-02**: User with `prefers-reduced-motion` enabled sees a static, non-animated fallback experience
- [ ] **PLSH-03**: GPU tier is detected on load and experience is automatically degraded for low-end hardware

---

## v2 Requirements (Deferred)

- Grain texture overlay — valuable polish but not blocking launch
- Ambient sound design — requires audio assets that don't exist yet
- SEO metadata + Open Graph share card — important post-launch
- Analytics integration (Plausible or similar) — post-launch
- Real photography swap workflow — when assets arrive from client

---

## Out of Scope

- Booking / reservation system — too early; not relevant pre-launch
- Backend CMS or content management — hardcoded for launch speed
- Multilingual support — English-only for v1
- Menu or pricing details — intentionally withheld for mystique
- Social media push CTAs — focus is waitlist conversion, not followers
- Full 3D real-time shadows + reflections simultaneously — performance budget constraint

---

## Traceability

| REQ-ID | Phase | Notes |
|--------|-------|-------|
| FOUND-01 | — | Preloader |
| FOUND-02 | — | Cursor |
| FOUND-03 | — | Scroll |
| FOUND-04 | — | Mobile fallback |
| HERO-01 | — | Core 3D scene |
| HERO-02 | — | Botanical art direction |
| HERO-03 | — | Particle system |
| HERO-04 | — | Mobile CSS scene |
| SECT-01 | — | Scroll-camera coupling |
| SECT-02 | — | 4 pillar sections |
| SECT-03 | — | GSAP text reveals |
| SECT-04 | — | Hover interactions |
| WAIT-01 | — | Email form |
| WAIT-02 | — | Floating CTA |
| WAIT-03 | — | Countdown timer |
| WAIT-04 | — | Submit success state |
| PLSH-01 | — | Postprocessing |
| PLSH-02 | — | Reduced motion |
| PLSH-03 | — | GPU tier detection |

---
*Last updated: 2026-03-02 after initial scoping*
