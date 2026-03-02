---
phase: 02-scene-skeleton
plan: 03
subsystem: ui
tags: [react, typescript, css, scroll, parallax, mobile, custom-properties]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: CssFallback, globals.css, tokens.css, App.tsx static tier branch, color token CSS custom properties
provides:
  - MobileCssScene component with passive scroll listener writing --mobile-scroll (0.0–1.0) to documentElement
  - 5-section scroll experience: Hero, Restaurant, Spa, Events, Rooftop (500vh total)
  - CSS glow orb parallax driven by --mobile-scroll via calc() transform in globals.css
  - mobile-bg-breathe keyframe animation for ambient depth
  - App.tsx static tier now renders MobileCssScene instead of CssFallback
affects: [phase-03-html-overlay, phase-05-context-loss]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - CSS custom property scroll tracking (--mobile-scroll) via passive scroll event listener
    - CSS calc() with custom properties for zero-JS parallax transforms
    - Scroll progress normalized to 0.0–1.0 range in useEffect with cleanup

key-files:
  created:
    - src/components/html/MobileCssScene.tsx
  modified:
    - src/styles/globals.css
    - src/App.tsx

key-decisions:
  - "CssFallback import removed from App.tsx (noUnusedLocals: true blocks build); component file retained for Phase 5 WebGL context loss wiring"
  - "--mobile-scroll is set on document.documentElement (not a React state) — zero React re-renders on scroll events"
  - "scroll listener computes total inside handler (not on mount) to handle layout shifts that may change scrollHeight after render"
  - "HTML overlay minHeight updated to 500vh in both mobile and desktop paths for consistency"

patterns-established:
  - "CSS-custom-property scroll pattern: single passive listener writes one normalized value, CSS does all animation math"
  - "MobileCssScene is scroll-aware; CssFallback remains truly static — distinction intentional for Phase 5"

requirements-completed: [HERO-04]

# Metrics
duration: 12min
completed: 2026-03-02
---

# Phase 2 Plan 03: Mobile CSS Scene Summary

**Scroll-aware 5-section mobile scene driven by --mobile-scroll CSS custom property: parallax glow orb, breathing gradient, and per-section copy — no JS animation, no RAF**

## Performance

- **Duration:** 12 min
- **Started:** 2026-03-02T15:30:00Z
- **Completed:** 2026-03-02T15:42:00Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- Created MobileCssScene with passive scroll listener writing --mobile-scroll (0–1) to documentElement
- 5 section panels (Hero, Restaurant, Spa, Events, Rooftop) each 100vh with luxury copy and Cormorant Garamond/Inter typography
- Gold glow orb drifts diagonally using CSS calc(--mobile-scroll) transform — zero JavaScript per-frame work
- mobile-bg-breathe keyframe animates filter brightness/saturation for ambient depth; paused on prefers-reduced-motion
- App.tsx static tier now renders MobileCssScene; HTML overlay minHeight updated to 500vh in both paths

## Task Commits

Each task was committed atomically:

1. **Task 1: Create MobileCssScene with scroll-driven parallax and gradient shifts** - `2ea5ace` (feat)
2. **Task 2: Wire MobileCssScene into App.tsx static tier branch** - `6d5dc1f` (feat)

**Plan metadata:** _(docs commit below)_

## Files Created/Modified
- `src/components/html/MobileCssScene.tsx` - Scroll-aware 5-section mobile scene; passive scroll listener writes --mobile-scroll; 80+ lines
- `src/styles/globals.css` - Added .mobile-scene CSS block with glow orb parallax, breathing animation, per-panel accents, reduced-motion support
- `src/App.tsx` - Static tier renders MobileCssScene; HTML overlay minHeight 400vh → 500vh; CssFallback import removed with Phase 5 note

## Decisions Made
- **CssFallback import removed from App.tsx:** `noUnusedLocals: true` in tsconfig.app.json causes the build to error on unused imports. The component file `src/components/html/CssFallback.tsx` is retained; App.tsx has a comment documenting Phase 5 re-integration. This is the correct TypeScript-compliant approach.
- **--mobile-scroll total computed inside handler:** `document.documentElement.scrollHeight - window.innerHeight` is computed on each scroll call (not cached on mount) so layout shifts (e.g. fonts loading, dynamic content) don't produce stale offsets.
- **No React state for scroll:** The --mobile-scroll CSS custom property is written directly to the DOM, keeping MobileCssScene re-render-free on scroll events — consistent with the Phase 1 Lenis-to-Zustand pattern.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed unused CssFallback import from App.tsx**
- **Found during:** Task 2 (build verification)
- **Issue:** Plan instructed to keep the `import { CssFallback }` even after replacing it in render. With `noUnusedLocals: true` in tsconfig.app.json, the TypeScript compiler errors: `'CssFallback' is declared but its value is never read`. Build blocked.
- **Fix:** Removed the import. Added a comment documenting Phase 5 re-integration purpose. CssFallback.tsx file itself is untouched.
- **Files modified:** src/App.tsx
- **Verification:** `npm run build` exits 0; `npx tsc --noEmit` zero errors
- **Committed in:** `6d5dc1f` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — build-blocking TypeScript error)
**Impact on plan:** Essential fix for build correctness. Intent preserved via comment. No scope creep.

## Issues Encountered
None beyond the auto-fixed deviation above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- MobileCssScene is complete and the static tier mobile experience is intentional and luxury-caliber
- Build is clean, TypeScript is zero-error
- Phase 2 Plan 04 (or subsequent plans) can proceed to 3D scene skeleton content
- Phase 5 will re-introduce CssFallback in a WebGL context-loss handler — note the import was intentionally removed here

## Self-Check: PASSED

- FOUND: src/components/html/MobileCssScene.tsx (80 lines, meets min_lines: 80)
- FOUND: src/styles/globals.css (contains mobile-scene rules)
- FOUND: src/App.tsx (renders MobileCssScene, minHeight 500vh)
- FOUND: .planning/phases/02-scene-skeleton/02-03-SUMMARY.md
- FOUND: commit 2ea5ace (Task 1)
- FOUND: commit 6d5dc1f (Task 2)
- FOUND: --mobile-scroll in MobileCssScene.tsx
- FOUND: MobileCssScene import in App.tsx
- FOUND: 500vh in App.tsx

---
*Phase: 02-scene-skeleton*
*Completed: 2026-03-02*
