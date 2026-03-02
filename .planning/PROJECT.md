# Jardin Lagos — Launch Hype Page

## What This Is

A 3D, immersive pre-launch website for Jardin — a luxury destination in Victoria Island, Lagos featuring a restaurant, spa, event centre, and rooftop. The page builds anticipation and captures waitlist registrations ahead of the June 1, 2026 opening. It is the first impression of the brand for Lagos's luxury audience.

## Core Value

Every visitor should feel like they're glimpsing a world-class escape — and immediately want to be part of it before it opens.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Immersive hero with interactive 3D space (Three.js/WebGL) — explorable environment, not just visuals
- [ ] Dedicated section for each pillar: Restaurant, Spa, Event Centre, Rooftop
- [ ] Email waitlist capture — primary CTA throughout the page
- [ ] Subtle live countdown timer to June 1, 2026 launch
- [ ] Placeholder visuals throughout (no real assets exist yet)
- [ ] Nobu/Cipriani aesthetic — old-money timeless luxury, understated opulence
- [ ] "World-class escape" feeling — serene, elevated, globally luxurious
- [ ] Fully responsive (mobile + desktop)
- [ ] Smooth, cinematic scroll transitions between sections

### Out of Scope

- Booking/reservation system — not needed pre-launch
- Backend CMS — static site, content hardcoded for launch
- Real photography/video — no assets ready; use high-quality placeholders
- Menu or pricing details — too early; tease concept only
- Social media push CTA — focus is waitlist, not followers

## Context

- **Brand**: Jardin (French: "Garden") — name suggests organic luxury, natural elegance
- **Location**: Victoria Island, Lagos — Nigeria's premium address for luxury hospitality
- **Audience**: Lagos's affluent class + diaspora + international visitors; people who know Nobu and Cipriani
- **Deadline**: June 1, 2026 — approximately 3 months from project start (March 2026)
- **Assets**: None exist yet — site must be built with placeholder content that slots in real assets later
- **Tone**: Aspirational, quiet confidence. Not loud luxury. The kind of place that doesn't need to shout.

## Constraints

- **Assets**: No photography, video, or brand identity files exist — design must work with placeholders
- **Timeline**: Live before June 1, 2026 — approximately 3 months
- **Tech**: Static site (no server needed for launch) — email capture via third-party form service
- **Performance**: 3D must be GPU-performant and not kill mobile browsers; fallback for low-end devices

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Three.js + React (react-three-fiber) | Best ecosystem for interactive 3D in web; large community, great docs | — Pending |
| Vite as build tool | Fast dev experience, minimal config, great for creative sites | — Pending |
| Tailwind CSS for layout/typography | Utility-first, fast iteration, excellent for design systems | — Pending |
| Formspree or Netlify Forms for waitlist | Zero backend, instant setup, captures emails to dashboard | — Pending |
| Placeholder strategy: Unsplash + CSS gradients | High-quality stock that matches the aesthetic; swap when real assets arrive | — Pending |

---
*Last updated: 2026-03-02 after initialization*
