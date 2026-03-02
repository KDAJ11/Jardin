---
phase: 01-foundation
plan: 04
subsystem: ui
tags: [preloader, svg-animation, app-wiring, lenis, r3f, canvas, zustand, cursor, smooth-scroll]

# Dependency graph
requires:
  - phase: 01-01
    provides: design tokens, Zustand stores, project scaffold
  - phase: 01-02
    provides: GPU detection (useExperienceTier), SceneRoot Canvas shell, CssFallback
  - phase: 01-03
    provides: LenisProvider (autoRaf: false), LenisFrameDriver, CustomCursor
provides:
  - src/components/html/Preloader.tsx — JARDIN wordmark SVG stroke-dashoffset animation + fade-out unmount
  - src/components/canvas/SceneRoot.tsx — updated with LenisRAFDriver inside Canvas for RAF bridge
  - src/App.tsx — fully wired: LenisProvider wrapping Canvas + HTML, CustomCursor, Preloader, CssFallback
affects: [02-webgl-canvas, 03-html-overlay, 04-3d-content, 05-polish-deploy]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Preloader state machine: drawing → holding → fading → done; onComplete fires at 2800ms to unmount"
    - "SVG stroke-dashoffset on <text> element as Phase 1 placeholder — replace with <path> elements from Figma"
    - "App.tsx wiring order: LenisProvider wraps everything; fixed canvas behind HTML overlay"
    - "showPreloader useState(true) in App.tsx — Preloader.onComplete sets to false"
    - "LenisRAFDriver inside SceneRoot Canvas — encapsulated RAF bridge, keeps SceneRoot self-contained"

key-files:
  created:
    - src/components/html/Preloader.tsx
  modified:
    - src/components/canvas/SceneRoot.tsx
    - src/App.tsx

key-decisions:
  - "Preloader uses CSS animation on SVG <text> stroke as Phase 1 placeholder — spec calls for <path> elements but Figma assets not yet available; placeholder delivers same visual"
  - "LenisRAFDriver added to SceneRoot (not just LenisProvider) — encapsulates RAF bridge inside Canvas component for self-contained SceneRoot"
  - "showPreloader state lives in App.tsx — Preloader is a pure controlled component, App owns the mount/unmount decision"
  - "pointerEvents: none on Preloader div — never blocks interactions with content beneath during fade"

requirements-completed: [FOUND-01, FOUND-02, FOUND-03, FOUND-04, PLSH-03]

# Metrics
duration: 3min
completed: 2026-03-02
---

# Phase 1 Plan 04: Cinematic Preloader and Final App Wiring Summary

**JARDIN SVG stroke-dashoffset preloader (drawing → holding → fading → done phases, 2.8s total) with LenisRAFDriver inside SceneRoot Canvas and fully wired App.tsx: LenisProvider wrapping Canvas + HTML overlay, Preloader controlled by useState, CustomCursor and CssFallback wired for all tiers**

## Performance

- **Duration:** ~17 min (including human verification checkpoint)
- **Started:** 2026-03-02T14:54:24Z
- **Completed:** 2026-03-02T15:11:00Z (post-checkpoint approval)
- **Tasks (auto):** 2 + 1 checkpoint
- **Files modified:** 4 (1 created, 3 modified — includes main.tsx fix)

## Accomplishments

- `Preloader.tsx` implements the JARDIN wordmark animation as SVG stroke-dashoffset on `--color-void` background — ink-flow feel with 1.5s stroke draw, fill transition at 1.8s, sub-text fade at 0.2s delay, full overlay fade at 2.2s, unmount at 2.8s via `onComplete`
- `SceneRoot.tsx` updated: `LenisRAFDriver` component encapsulated inside SceneRoot renders inside `<Canvas>` and drives `lenis.raf(performance.now())` on every r3f `useFrame` tick — ONE RAF loop for scroll + 3D rendering
- `App.tsx` fully wired: `LenisProvider` wraps Canvas + HTML overlay; `showPreloader` useState controls Preloader mounting; static tier renders `CssFallback` directly without `LenisProvider`; canvas wrapper at `position: fixed; z-index: 0; pointer-events: none`, HTML overlay at `position: relative; z-index: 1`

## Task Commits

Each task was committed atomically:

1. **Task 1: Build Preloader and update SceneRoot with Lenis RAF driver** - `39e4001` (feat)
2. **Task 2: Wire all Phase 1 components into the final App.tsx** - `20f57e5` (feat)
3. **Auto-fix: Add try/catch around getGPUTier in main.tsx** - `975ada7` (fix — Rule 1: Bug)
4. **Task 3: Checkpoint verified and approved** - human-verify gate passed 2026-03-02

**Plan metadata:** (docs commit follows)

## Files Created/Modified

- `src/components/html/Preloader.tsx` — SVG stroke-dashoffset JARDIN wordmark animation; state machine with 4 phases; onComplete callback for unmount
- `src/components/canvas/SceneRoot.tsx` — Added LenisRAFDriver component with useLenis() + useFrame; renders inside Canvas
- `src/App.tsx` — Complete Phase 1 wiring: LenisProvider root, showPreloader useState, Preloader, fixed canvas wrapper, HTML overlay, CustomCursor, CssFallback for static tier

## App.tsx Component Tree

```
Full / Reduced tier:
  <LenisProvider>              ← ReactLenis root, autoRaf: false, lerp: 0.08
    <ScrollSubscriber />       ← writes to Zustand getState().setScroll() (inside LenisProvider)
    <CustomCursor />           ← desktop ring + gold dot, fixed, mix-blend-mode: difference
    <Preloader onComplete />   ← shown when showPreloader true, z-index: 10000
    [div fixed z:0 no-ptr]     ← canvas wrapper
      <SceneRoot>              ← r3f Canvas, DPR [1,1.5], antialias: tier==='full'
        <LenisRAFDriver />     ← useLenis() + useFrame → lenis.raf(performance.now())
    [div rel z:1 min:400vh]    ← HTML overlay (Phase 2+ adds scroll sections here)
      <div h:100vh>            ← Phase 1 placeholder JARDIN heading

Static tier:
  <>
    <CustomCursor />
    <Preloader onComplete />
    <CssFallback />            ← luxury CSS gradient + wordmark, no canvas
  </>
```

## LenisRAFDriver Pattern

The `LenisRAFDriver` component lives inside `SceneRoot` and renders inside `<Canvas>`:

```typescript
function LenisRAFDriver() {
  const lenis = useLenis()        // useLenis() no-arg: returns instance, no scroll subscription
  useFrame(() => {
    if (lenis) lenis.raf(performance.now())  // drives Lenis on every r3f tick
  })
  return null
}
```

This component:
- Uses `useLenis()` (no-arg form) — gets the lenis instance from LenisProvider context above it in the tree
- Calls `lenis.raf(performance.now())` on every r3f `useFrame` tick
- Returns `null` — no DOM output, pure side-effect component
- Paired with `autoRaf: false` in LenisProvider — together they ensure ONE RAF loop total

## Preloader State Management

```typescript
// App.tsx
const [showPreloader, setShowPreloader] = useState(true)

{showPreloader && (
  <Preloader onComplete={() => setShowPreloader(false)} />
)}
```

- `showPreloader` starts `true` — Preloader is first thing rendered
- Preloader manages its own internal phase state: `drawing → holding → fading → done`
- At 2800ms, Preloader calls `onComplete` → `setShowPreloader(false)` → Preloader unmounts from App
- Content was rendered BENEATH the preloader the entire time (just hidden by the overlay)
- No separate content fade-in needed — preloader fades to transparent, content becomes visible

## Lenis Config Reference (for Phase 2+)

```
lerp: 0.08          — slightly slower than default 0.1 for luxury momentum feel
duration: 1.2       — longer deceleration curve
easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))  — exponential decay
autoRaf: false      — MANDATORY when r3f is present; LenisRAFDriver drives it
```

## Phase 2 Import Reference

All Phase 1 files Phase 2 will import from:

```
src/store/experience.ts         — useExperienceStore, ExperienceTier type
src/store/scroll.ts             — useScrollStore (scrollProgress, scrollY, setScroll)
src/hooks/useExperienceTier.ts  — useExperienceTier() → 'full' | 'reduced' | 'static'
src/styles/tokens.css           — CSS custom properties (--color-*, --type-*)
src/components/canvas/SceneRoot.tsx  — add 3D scene content as Canvas children
src/assets/config.ts            — ASSETS manifest for image slots
```

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Added try/catch around getGPUTier in main.tsx to prevent blank screen on GPU detection failure**
- **Found during:** Task 2 verification (build + runtime testing)
- **Issue:** The async IIFE in `main.tsx` awaited `getGPUTier()` with no error handling. If GPU detection threw (e.g., WebGL context creation failure, timeout, or network error fetching benchmark data), the entire React tree would never mount — resulting in a permanent blank screen.
- **Fix:** Wrapped `getGPUTier()` in try/catch; on failure, falls back to `tier: 0` and stores `'static'` in the Zustand store. React still mounts and the CSS fallback renders correctly.
- **Files modified:** `src/main.tsx`
- **Verification:** Build exits 0; confirmed tier 0 fallback path is reachable
- **Committed in:** `975ada7` (fix commit)

*Note on other deviations:* The note in Task 1 about using `useLenis()` (no-arg form) was already the established pattern from Plan 03. SceneRoot encapsulates `LenisRAFDriver` rather than importing `LenisFrameDriver` from LenisProvider.tsx — this is functionally identical but keeps the component self-contained.

---

**Total deviations:** 1 auto-fixed (Rule 1 — bug fix)
**Impact on plan:** Auto-fix essential for error resilience. No scope creep.

## Checkpoint Status

**Human verification APPROVED** (2026-03-02) — all 4 Phase 1 requirements confirmed visually:

1. FOUND-01: Preloader animation — JARDIN wordmark draws in on `--color-void` background; "Victoria Island · Lagos" fades in below; overlay fades out at ~2.8s and reveals page content. Ink-flow feel confirmed.
2. FOUND-02: Custom cursor — OS cursor hidden; 16px ivory ring + gold dot follows mouse; expands to 40px gold on hover over JARDIN heading; compresses on click. Desktop-only confirmed.
3. FOUND-03: Smooth scroll — Lenis momentum feel confirmed; physically smooth deceleration with lerp: 0.08 noticeably different from native browser scroll.
4. FOUND-04 / PLSH-03: GPU tier detected before first render, tier stored in Zustand; no WebGL errors in DevTools. Enabling prefers-reduced-motion triggers CSS fallback (forest gradient + wordmark) with no canvas.

Phase 1 is complete. Phase 2 may begin.

---
*Phase: 01-foundation*
*Completed: 2026-03-02*

## Self-Check: PASSED

All required files verified present on disk:
- FOUND: src/components/html/Preloader.tsx (exports Preloader, phase state machine, onComplete callback)
- FOUND: src/components/canvas/SceneRoot.tsx (contains LenisRAFDriver, useLenis, useFrame, lenis.raf)
- FOUND: src/App.tsx (contains LenisProvider, SceneRoot, CssFallback, CustomCursor, Preloader, showPreloader)
- FOUND: src/main.tsx (try/catch around getGPUTier, tier 0 fallback)
- FOUND: .planning/phases/01-foundation/01-04-SUMMARY.md

Commits 39e4001, 20f57e5, 975ada7 confirmed in git log. Human verification checkpoint APPROVED 2026-03-02. Phase 1 complete.
