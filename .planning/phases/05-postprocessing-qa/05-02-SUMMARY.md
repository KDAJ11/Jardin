---
phase: 05-postprocessing-qa
plan: "02"
subsystem: accessibility
tags: [reduced-motion, a11y, canvas, useFrame, hooks]
dependency_graph:
  requires: []
  provides: [useReducedMotion hook, frozen 3D animation under reduced-motion OS setting]
  affects: [HeroGeometry, HeroParticles, SectionMoments]
tech_stack:
  added: [useReducedMotion hook]
  patterns: [matchMedia + addEventListener('change') for reactive OS setting reads, early-return inside useFrame callback (not around hook call)]
key_files:
  created:
    - src/hooks/useReducedMotion.ts
  modified:
    - src/components/canvas/HeroGeometry.tsx
    - src/components/canvas/HeroParticles.tsx
    - src/components/canvas/SectionMoments.tsx
decisions:
  - "main.tsx prefersReduced routing already correct — no modification needed"
  - "reducedMotion guard is early return inside useFrame callback, not around the hook call — hooks-rules compliant"
  - "Meshes remain mounted and visible under reduced motion; only animation ticks are frozen — all content stays accessible"
  - "CameraRig and SceneLighting deliberately excluded — they respond to user scroll input, not autonomous animation"
metrics:
  duration: "3 min"
  completed: "2026-03-02"
  tasks_completed: 2
  files_created: 1
  files_modified: 3
---

# Phase 5 Plan 02: Reduced-Motion Accessibility Summary

Defensive reduced-motion layer for 3D canvas: JWT auth with a `useReducedMotion` hook frozen inside `useFrame` callbacks across all animated canvas components.

## What Was Built

### 1. main.tsx Routing Confirmation (no code change)

`main.tsx` lines 28 and 32 were confirmed present and correct:

```typescript
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (webglAvailable && !prefersReduced) {
```

When `prefersReduced` is true, `tier` stays `'static'`. The static tier renders `MobileCssScene` only — no `Canvas` is mounted, no GSAP timelines run. This is the primary (first-layer) reduced-motion guard. No changes were made.

### 2. CSS Rules Already In Place (no code change)

Confirmed present in existing stylesheets:

**`src/styles/globals.css`:**
```css
@media (prefers-reduced-motion: reduce) {
  .css-fallback__glow { animation-play-state: paused; }
}
@media (prefers-reduced-motion: reduce) {
  .mobile-scene__bg { animation-play-state: paused; }
  .mobile-scene__bg::after { transition: none; }
}
```

**`src/styles/sections.css`:**
```css
@media (prefers-reduced-motion: reduce) {
  .pillar-card__label, .pillar-card__rule, .pillar-card__title, .pillar-card__body {
    opacity: 1;
    transform: none;
  }
  .pillar-card, .pillar-card::before { transition: none; }
}
```

All CSS rules are already pausing decorative animations correctly. No changes were made.

### 3. useReducedMotion Hook (`src/hooks/useReducedMotion.ts`)

New hook providing a reactive boolean for the OS `prefers-reduced-motion` setting:

- Reads `matchMedia` synchronously on mount — no flash of animated content
- Listens for runtime OS setting changes via `addEventListener('change')`
- Returns `false` on SSR (`typeof window === 'undefined'`) — safe default
- Lightweight: one query object, one event listener, cleaned up on unmount

### 4. useFrame Guards Added to Canvas Components

The pattern applied to each component:

```typescript
// Import at top of file
import { useReducedMotion } from '../../hooks/useReducedMotion'

// Inside component function (at hook level, not conditionally)
const reducedMotion = useReducedMotion()

// Inside each useFrame callback — first line
useFrame(({ clock }) => {
  if (reducedMotion) return  // freeze all animation for accessibility
  // ... existing animation code unchanged ...
})
```

**HeroGeometry.tsx** — guard added to the single `useFrame` that drives leaf float, Y-axis rotation, and scroll-aware scale. Leaves freeze at their initial mount transforms.

**HeroParticles.tsx** — guard added inside `HeroParticlesInner` (the tier-gated inner component) to the `useFrame` driving sin-based per-particle drift and scroll opacity fade. Particles freeze at their initial positions with full opacity.

**SectionMoments.tsx** — guard added to all four sub-component `useFrame` callbacks:
- `RestaurantMoment` — stacked slab Y-rotation and scroll scale
- `SpaMoment` — sphere + torus rings slow Y+X rotation and scroll scale
- `EventsMoment` — column+crown independent dual-axis crown rotation and scroll scale
- `RooftopMoment` — deck+fins Y-rotation and scroll scale

**Components deliberately NOT guarded:**
- `CameraRig` — scroll-lerp responds to user scroll input, not autonomous animation
- `SceneLighting` — follows camera position, not autonomous

## Deviations from Plan

None — plan executed exactly as written.

## Build Verification

`npm run build` exits 0. Output: `✓ built in 4.65s`. The only warning is a pre-existing chunk size advisory for the Three.js bundle (1,199 kB before gzip) — not caused by this plan.

## Browser Verification Procedure

Since this is an automated build agent, browser devtools verification was not performed. The implementation follows the exact guard pattern specified in the plan. Manual verification steps:

1. DevTools > Rendering > check "Emulate CSS media feature prefers-reduced-motion: reduce"
2. Reload — page loads in static tier (MobileCssScene visible, no Canvas): proves main.tsx first-layer routing works
3. All content visible: Restaurant, Spa, Event Centre, Rooftop sections, WaitlistForm, CountdownTimer, FloatingCTA
4. Optional: temporarily disable `!prefersReduced` check in main.tsx, reload — Canvas present but all leaves/particles/moments frozen at initial pose

## Self-Check: PASSED

Files confirmed:
- `src/hooks/useReducedMotion.ts` — created
- `src/components/canvas/HeroGeometry.tsx` — modified (import + guard)
- `src/components/canvas/HeroParticles.tsx` — modified (import + guard)
- `src/components/canvas/SectionMoments.tsx` — modified (import + guard, all 4 sub-components)

Commits confirmed:
- `71ca5b1` — feat(05-02): create useReducedMotion hook
- `7e0f542` — feat(05-02): add useReducedMotion guards to canvas components
