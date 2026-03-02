---
phase: 04-html-overlay
plan: 01
subsystem: html-overlay
tags: [gsap, intersection-observer, reveal-animation, typography, hover-interaction]
dependency_graph:
  requires:
    - src/styles/tokens.css
    - src/styles/globals.css
  provides:
    - src/components/html/sections/SectionOverlay.tsx
    - src/components/html/sections/PillarCard.tsx
    - src/components/html/sections/HeroOverlay.tsx
    - src/styles/sections.css
  affects:
    - src/styles/globals.css
tech_stack:
  added:
    - gsap@3.12.7 (exact pin, no caret)
  patterns:
    - IntersectionObserver for scroll-triggered reveal (not GSAP ScrollTrigger)
    - GSAP timeline for staggered opacity + translateY animation
    - CSS pre-reveal hidden state with transition:none (GSAP owns animation)
    - prefers-reduced-motion: CSS shows content immediately, JS skips GSAP
key_files:
  created:
    - src/components/html/sections/HeroOverlay.tsx
    - src/components/html/sections/PillarCard.tsx
    - src/components/html/sections/SectionOverlay.tsx
    - src/styles/sections.css
  modified:
    - src/styles/globals.css (added @import './sections.css')
    - package.json (added gsap@3.12.7)
decisions:
  - "IntersectionObserver over ScrollTrigger: Lenis smooth-scroll virtualises scroll position; IntersectionObserver uses real DOM visibility which is correct for this use case"
  - "gsap@3.12.7 exact pin: consistent with all other production deps in this project (no carets)"
  - "Hero panel has no reveal animation: it is above the fold and must be visible immediately on load"
  - "GSAP owns opacity+y transition — CSS elements set to transition:none to prevent conflicting CSS transitions"
  - "hasRevealed.current ref prevents re-triggering on scroll-back (one-shot reveal)"
metrics:
  duration: 3 min
  completed_date: "2026-03-02"
  tasks: 2
  files_created: 4
  files_modified: 2
---

# Phase 4 Plan 01: HTML Overlay Content Layer Summary

**One-liner:** Scroll-triggered cinematic text reveals and hover micro-interactions for all five section panels using GSAP + IntersectionObserver, with Cormorant Garamond display hierarchy and Inter body type throughout.

## What Was Built

### Components

**`SectionOverlay.tsx`** — Assembles all five section panels in scroll order. Renders `HeroOverlay` followed by four `PillarCard` instances with final luxury copy. Marked `as const` to preserve literal type narrowing on the sections array.

**`HeroOverlay.tsx`** — Static hero panel. Above the fold, so no reveal animation. Displays the JARDIN wordmark (`hero-overlay__wordmark`, Cormorant Garamond 300, `var(--type-display)`, 0.4em tracking), location line, and opening-month line in the correct typographic hierarchy.

**`PillarCard.tsx`** — Reusable pillar panel. Owns its `IntersectionObserver` and GSAP reveal timeline:
- Observer fires at `threshold: 0.25` (25% visible)
- `hasRevealed.current` ref ensures one-shot reveal (no re-animation on scroll-back)
- GSAP `gsap.to()` staggers `.pillar-card__rule`, `.pillar-card__label`, `.pillar-card__title`, `.pillar-card__body` in order — `opacity: 1`, `y: 0`, `duration: 1.1`, `ease: 'power3.out'`, `stagger: 0.18`
- `prefers-reduced-motion` check: if matched, function returns early — CSS media query already sets elements to `opacity: 1 / transform: none`

### CSS (`sections.css`)

- **Layout:** `.section-panel` (`min-height: 100vh`, flex column, centered); `--hero` variant centered, `--pillar` variant left-aligned max-width 680px
- **Pillar card elements:** All type using `var(--type-*)` tokens; all colors using `var(--color-*)` tokens — zero hardcoded values
- **Pre-reveal hidden state:** Elements set `opacity: 0; transform: translateY(24px); transition: none` — GSAP animates them, not CSS transitions
- **Hover micro-interaction:** `scale(1.012)` on `.pillar-card`, radial gold glow via `::before` pseudo-element fades from `opacity: 0` to `1` on hover
- **Reduced motion override:** Full `@media (prefers-reduced-motion: reduce)` block restores `opacity: 1; transform: none` and removes transitions

## Section Copy Decisions

- **Restaurant ("The Garden Table"):** Emphasises seasonal, private-kitchen quality
- **Spa ("Still"):** Single-word headline for maximum stillness; body conveys luxury unhurried pace
- **Events ("Gather in Style"):** Inclusive of all event types without diluting the premium tone
- **Rooftop ("Above the City"):** Lagos context anchors the brand geographically; copy is confident not boastful

## GSAP Version and IntersectionObserver Rationale

**GSAP pinned at 3.12.7** (exact, no caret) — consistent with all other production dependencies in this project per the decision established in Plan 01-01.

**IntersectionObserver used instead of GSAP ScrollTrigger** because Lenis smooth-scroll virtualises the scroll position — ScrollTrigger reads `window.scrollY` which reports Lenis's animated value, not the true DOM position of elements. IntersectionObserver operates on real DOM visibility, which is the correct trigger for content reveals in a Lenis-driven page.

## Deviations from Plan

None — plan executed exactly as written.

The `globals.css` file had two additional imports (`floating.css`, `waitlist.css`) added by a previous plan execution. The `sections.css` import was appended alongside these correctly.

## Self-Check: PASSED

- `src/components/html/sections/HeroOverlay.tsx` — FOUND
- `src/components/html/sections/PillarCard.tsx` — FOUND
- `src/components/html/sections/SectionOverlay.tsx` — FOUND
- `src/styles/sections.css` — FOUND
- `@import './sections.css'` in `globals.css` — FOUND
- `gsap@3.12.7` in `node_modules/` — FOUND
- Commit `bc26549` (Task 1: CSS + GSAP install) — FOUND
- Commit `d726524` (Task 2: components) — FOUND
- `npm run build` exits 0 — CONFIRMED
