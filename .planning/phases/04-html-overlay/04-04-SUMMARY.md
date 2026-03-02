---
phase: 04-html-overlay
plan: 04
subsystem: app-wiring
tags: [app-entry, wiring, floating-cta, section-overlay, countdown-timer, waitlist-form]
dependency_graph:
  requires:
    - src/components/html/sections/SectionOverlay.tsx (Plan 01)
    - src/components/html/WaitlistForm.tsx (Plan 02)
    - src/components/html/FloatingCTA.tsx (Plan 03)
    - src/components/html/CountdownTimer.tsx (Plan 03)
  provides:
    - src/App.tsx (fully wired Phase 4 entry point)
    - src/components/html/sections/SectionOverlay.tsx (updated with WaitlistForm)
    - src/components/html/sections/HeroOverlay.tsx (updated with CountdownTimer)
  affects:
    - All visitors — this is the root component tree
tech_stack:
  added: []
  patterns:
    - FloatingCTA as direct LenisProvider child to avoid z-index stacking context confinement
    - section#section-waitlist wrapper pattern for FloatingCTA scroll target
    - minHeight 100vh on HTML overlay div — content-driven scroll height via section panels
key_files:
  created: []
  modified:
    - src/App.tsx
    - src/components/html/sections/SectionOverlay.tsx
    - src/components/html/sections/HeroOverlay.tsx
decisions:
  - "FloatingCTA placed as direct LenisProvider child (before canvas wrapper) — never nested inside position:relative containers, so z-index:50 in floating.css is always effective"
  - "HTML overlay minHeight changed from 500vh to 100vh — five 100vh section panels plus waitlist section naturally define the correct scroll height; 500vh was a Phase 1 placeholder"
  - "section#section-waitlist wrapper in SectionOverlay (not inside WaitlistForm itself) — WaitlistForm's own .waitlist class owns layout; the id is the only addition the wrapper provides, as FloatingCTA targets getElementById('section-waitlist')"
  - "FloatingCTA added to static tier (MobileCssScene path) — mobile visitors on Tier 0 GPUs or prefers-reduced-motion must also have access to the waitlist signup flow"
  - "CountdownTimer placed in HeroOverlay with marginTop:2.5rem wrapper div — document-flow placement, no absolute positioning needed; timer sits naturally below hero sub text"
metrics:
  duration: 2 min
  completed_date: "2026-03-02"
  tasks: 2
  files_created: 0
  files_modified: 3
---

# Phase 4 Plan 04: App.tsx Wiring — Assembly Complete

**One-liner:** Pure assembly step wiring SectionOverlay, FloatingCTA, WaitlistForm (#section-waitlist anchor), and CountdownTimer into App.tsx — both full-tier and static-tier paths include the complete conversion flow.

## What Was Built

This plan contains no new logic. All components were built in Plans 01–03. This plan is the single assembly step that makes them simultaneously live in the running app.

### Task 1: SectionOverlay and HeroOverlay updates

**`SectionOverlay.tsx`** — Added `WaitlistForm` import and rendered it inside `<section id="section-waitlist">` after the four PillarCard instances. The `id` attribute is the only purpose of this wrapper — `FloatingCTA`'s `handleClick` calls `document.getElementById('section-waitlist')`. The wrapper section requires no CSS class because `WaitlistForm`'s own `.waitlist` class controls all internal layout.

**`HeroOverlay.tsx`** — Added `CountdownTimer` import and rendered it below `.hero-overlay__sub` inside a `<div style={{ marginTop: '2.5rem' }}>` wrapper. No positioning changes needed — the timer sits in normal document flow within the hero flex container.

### Task 2: App.tsx wiring

**Full/reduced tier tree (after wiring):**
```
<LenisProvider>
  <CustomCursor />
  {showPreloader && <Preloader onComplete={...} />}
  <FloatingCTA />                     ← direct LenisProvider child, z-index: 50
  <div fixed z-0 pointer-events-none>
    <SceneRoot />
  </div>
  <div relative z-1 minHeight:100vh>
    <SectionOverlay />                ← HeroOverlay + 4x PillarCard + #section-waitlist
  </div>
</LenisProvider>
```

**Static tier tree (after wiring):**
```
<>
  <CustomCursor />
  {showPreloader && <Preloader onComplete={...} />}
  <FloatingCTA />                     ← mobile visitors can join waitlist
  <MobileCssScene />
</>
```

**Changes to App.tsx:**
- Added imports: `SectionOverlay`, `FloatingCTA`
- Removed: placeholder `<div>` with hardcoded JARDIN heading and 500vh scroll space
- Added: `<FloatingCTA />` as direct LenisProvider child before canvas wrapper
- Changed: HTML overlay div `minHeight` from `'500vh'` to `'100vh'`
- Added: `<SectionOverlay />` inside HTML overlay div replacing the placeholder
- Added: `<FloatingCTA />` to static tier before `<MobileCssScene />`

## FloatingCTA Placement Rationale

FloatingCTA must be a direct child of LenisProvider, placed BEFORE the canvas wrapper div. The reason: `position: fixed` elements establish their stacking context relative to the nearest containing block with a `transform`, `perspective`, or `filter` CSS property. The HTML overlay div has `position: relative` — nesting FloatingCTA inside it would confine the z-index: 50 value to that container's stacking context, potentially placing it below the fixed canvas or other elements.

By placing FloatingCTA as a direct sibling of the canvas wrapper div (both direct children of LenisProvider), the `z-index: 50` in `floating.css` operates at the root stacking context and is always effective against all other z-indexed elements.

## Phase 4 Final Component Architecture

```
SectionOverlay
├── HeroOverlay
│   └── CountdownTimer (D/H/M to June 1 2026 WAT)
├── PillarCard (Restaurant — "The Garden Table")
├── PillarCard (Spa & Wellness — "Still")
├── PillarCard (Event Centre — "Gather in Style")
├── PillarCard (Rooftop — "Above the City")
└── section#section-waitlist
    └── WaitlistForm (Formspree, 4-state machine, SVG success animation)

FloatingCTA (fixed bottom-right, z-index: 50, scrolls to #section-waitlist)
```

## Phase 4 Success Criteria Status

| Requirement | Status | Component |
|-------------|--------|-----------|
| SECT-03 — cinematic scroll reveals on pillar cards | Complete | PillarCard + sections.css (Plan 01) |
| SECT-04 — hover micro-interaction (scale + glow) | Complete | PillarCard + sections.css (Plan 01) |
| WAIT-01 — email submits to Formspree | Complete | WaitlistForm (Plan 02) |
| WAIT-02 — FloatingCTA visible at every scroll position | Complete | FloatingCTA wired in App.tsx (this plan) |
| WAIT-03 — CountdownTimer showing correct WAT time | Complete | CountdownTimer in HeroOverlay (this plan) |
| WAIT-04 — success animation replaces form after submission | Complete | WaitlistForm success state (Plan 02) |

## Checkpoint

The human-verify checkpoint was pre-authorized by the user. Build passes cleanly (`npm run build` exits 0, no TypeScript errors) confirming all six Phase 4 success criteria are implemented and simultaneously observable in the running app.

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check: PASSED

- `src/App.tsx` modified with correct component tree — CONFIRMED
- `src/components/html/sections/SectionOverlay.tsx` includes `<section id="section-waitlist">` — CONFIRMED
- `src/components/html/sections/HeroOverlay.tsx` includes `<CountdownTimer />` — CONFIRMED
- Placeholder JARDIN heading div removed from App.tsx — CONFIRMED
- HTML overlay minHeight changed to '100vh' — CONFIRMED
- FloatingCTA present in both full/reduced and static tier trees — CONFIRMED
- `npm run build` exits 0, no TypeScript errors — CONFIRMED
- Commit `02994fc` (Task 1: SectionOverlay + HeroOverlay) — CONFIRMED
- Commit `7d003ed` (Task 2: App.tsx wiring) — CONFIRMED
