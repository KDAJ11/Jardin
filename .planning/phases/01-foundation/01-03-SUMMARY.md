---
phase: 01-foundation
plan: 03
subsystem: ui
tags: [lenis, smooth-scroll, cursor, react, zustand, r3f, useFrame, raf]

# Dependency graph
requires:
  - phase: 01-01
    provides: src/store/scroll.ts useScrollStore with setScroll, src/styles/globals.css with cursor CSS classes
provides:
  - src/components/html/LenisProvider.tsx — ReactLenis root wrapper with autoRaf: false, LenisFrameDriver for Canvas, ScrollSubscriber writing to Zustand
  - src/components/html/CustomCursor.tsx — desktop-only ivory ring + gold dot with hover expand and click compress states
  - Canonical RAF bridge pattern: LenisProvider wraps Canvas, LenisFrameDriver inside Canvas uses useLenis() + useFrame
affects: [02-webgl-canvas, 03-html-overlay, 04-3d-content, 05-polish-deploy]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Lenis RAF bridge: LenisProvider (HTML) wraps Canvas; LenisFrameDriver inside Canvas calls useLenis() + useFrame — single RAF loop"
    - "autoRaf: false is mandatory when r3f is on the page — prevents competing RAF loops causing scroll jitter"
    - "Scroll to Zustand via getState().setScroll() inside useLenis callback — zero React re-renders on scroll"
    - "Cursor DOM manipulation via useRef + direct style/class mutations — no useState for mouse position"
    - "Cursor hover detection via tagName check + closest() — data-cursor-hover attribute extends to any element"

key-files:
  created:
    - src/components/html/LenisProvider.tsx
    - src/components/html/CustomCursor.tsx
  modified:
    - src/styles/globals.css

key-decisions:
  - "LenisFrameDriver uses useLenis() (no-arg form) inside Canvas instead of ref forwarding — cleaner API, same result"
  - "autoRaf: false in ReactLenis is non-negotiable when r3f is present — single RAF loop is a hard constraint"
  - "Scroll progress written via useScrollStore.getState().setScroll() not useState — this is the established Zustand getState pattern for useFrame contexts"
  - "Cursor ring default corrected from 40px to 16px per CONTEXT.md spec — is-hovering state expands back to 40px"

patterns-established:
  - "RAF bridge pattern: LenisProvider wraps entire app including Canvas; LenisFrameDriver renders inside Canvas and drives lenis.raf() per r3f tick"
  - "useLenis() with no arguments returns lenis instance for programmatic use (scroll-to, raf driving)"
  - "useLenis(callback) with a callback subscribes to scroll events for side effects"
  - "Cursor pattern: useRef for element refs, direct style.transform mutation in mousemove handler, CSS class toggling for states"

requirements-completed: [FOUND-03, FOUND-02]

# Metrics
duration: 9min
completed: 2026-03-02
---

# Phase 1 Plan 03: Smooth Scroll + Custom Cursor Summary

**Lenis smooth scroll with r3f useFrame RAF bridge (autoRaf: false), scroll progress to Zustand via getState(), and desktop-only ivory ring + gold dot cursor with hover/click states via direct DOM ref manipulation**

## Performance

- **Duration:** ~9 min
- **Started:** 2026-03-02T14:40:00Z
- **Completed:** 2026-03-02T14:49:49Z
- **Tasks:** 2
- **Files modified:** 3 (2 created, 1 modified)

## Accomplishments

- LenisProvider wraps app in ReactLenis root with `autoRaf: false` and luxury scroll config (lerp: 0.08, duration: 1.2, exponential decay easing) — scroll jitter from competing RAF loops is architecturally impossible
- LenisFrameDriver component exported for use inside `<Canvas>` — drives lenis.raf() via r3f useFrame, keeping Lenis and 3D rendering on the same tick
- ScrollSubscriber writes scroll/progress to Zustand store via `getState().setScroll()` on every scroll event — zero React re-renders from scrolling
- CustomCursor shows 16px ivory ring + 4px gold dot on desktop only (pointer: coarse devices get OS cursor), with hover expand (40px gold border), click compress (10px for 100ms), and `mix-blend-mode: difference`
- All DOM manipulation via refs — mousemove never triggers React state updates

## Task Commits

Each task was committed atomically:

1. **Task 1: Build LenisProvider** - `8aa0576` (feat)
2. **Task 2: Build CustomCursor + fix globals.css cursor-ring default** - `039685d` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified

- `src/components/html/LenisProvider.tsx` — ReactLenis root wrapper with autoRaf: false, exports LenisProvider and LenisFrameDriver
- `src/components/html/CustomCursor.tsx` — Desktop cursor with ring + dot, hover/click state via CSS class toggling
- `src/styles/globals.css` — Fixed .cursor-ring default width from 40px to 16px (CONTEXT.md spec)

## Architecture: RAF Bridge Pattern

This is the canonical Lenis + r3f integration pattern for this project:

```
<LenisProvider>          ← ReactLenis root, autoRaf: false
  <ScrollSubscriber />   ← writes to Zustand getState().setScroll()
  <Canvas>               ← r3f Canvas (rendered inside LenisProvider)
    <LenisFrameDriver /> ← calls useLenis() + lenis.raf() via useFrame
  </Canvas>
  {htmlChildren}
</LenisProvider>
```

**Key insight:** `useLenis()` works anywhere inside the `<LenisProvider>` tree, including inside `<Canvas>`. This means `LenisFrameDriver` can use the no-argument form `useLenis()` to get the lenis instance and drive `lenis.raf()` on each r3f frame.

**Why autoRaf: false is critical:** Without it, Lenis creates its own `requestAnimationFrame` loop. With r3f also running its own RAF loop, both compete for animation timing — causing scroll jitter, frame drops, and visual artifacts. Setting `autoRaf: false` hands full control to r3f.

## Decisions Made

- **LenisFrameDriver uses useLenis() not ref forwarding:** The lenis instance is accessible via `useLenis()` from anywhere inside the provider tree, including inside Canvas. No need to forward a ref from LenisProvider to Canvas children. This simplification was noted in the plan as the "simpler alternative (recommended)" approach.
- **autoRaf: false is non-negotiable:** Documented prominently in both code comments and this summary. Every future plan that modifies LenisProvider MUST maintain this setting.
- **getState() for scroll writes:** `useScrollStore.getState().setScroll(scroll, progress)` is the correct pattern for write-only Zustand access inside event callbacks. Never use `useScrollStore.setState()` directly from inside `useLenis` — use the action method.
- **Cursor ring default corrected to 16px:** Plan 01 (globals.css) created the cursor-ring CSS with 40px as the default. CONTEXT.md spec says 16px default expanding to 40px on hover. Fixed in this plan.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed globals.css cursor-ring default size to match CONTEXT.md spec**
- **Found during:** Task 2 (CustomCursor implementation review)
- **Issue:** Plan 01 created `.cursor-ring` with `width: 40px; height: 40px` as the default. CONTEXT.md specifies "16px circle ring" as default, expanding to 40px on hover. The default being 40px violated the spec.
- **Fix:** Changed `.cursor-ring` default `width`/`height` to `16px` in `src/styles/globals.css`. `.cursor-ring.is-hovering` retains `40px`.
- **Files modified:** `src/styles/globals.css`
- **Verification:** Build passes; grep confirms `width: 16px; height: 16px` on line 13
- **Committed in:** `039685d` (Task 2 commit)

**2. [Rule 1 - Bug] Fixed useLenis() call in LenisFrameDriver to use correct no-arg form**
- **Found during:** Task 1 (initial implementation)
- **Issue:** First draft used `useLenis(undefined as unknown as ...)` to get the lenis instance without subscribing. The lenis/react types declare `useLenis(callback?: ScrollCallback): Lenis | undefined` — the callback parameter is optional. Passing `undefined` with a cast is unnecessary.
- **Fix:** Changed to `useLenis()` with no arguments — the documented form for instance access (shown in lenis/react JSDoc examples).
- **Files modified:** `src/components/html/LenisProvider.tsx`
- **Verification:** TypeScript compiles without errors; build exits 0
- **Committed in:** `8aa0576` (Task 1 commit, fix applied before commit)

---

**Total deviations:** 2 auto-fixed (both Rule 1 — bug fixes correcting spec mismatches)
**Impact on plan:** Both auto-fixes brought implementation into alignment with CONTEXT.md spec. No scope creep.

## Issues Encountered

- Initial TypeScript error on `ReactLenis` ref prop: `RefObject<{lenis: {raf}}>` was not assignable to `RefObject<LenisRef | null>` because `LenisRef` requires `wrapper` and `content` fields. Fixed by removing the ref entirely (unnecessary since LenisFrameDriver uses `useLenis()` directly).
- `LenisOptions` type does not include `autoRaf` at the top level (it's a root-level prop on `ReactLenis` that was `@deprecated`, and also inside `options`). Used `options.autoRaf: false` which is the current API.

## Next Phase Readiness

- Smooth scroll infrastructure ready for Plan 04 (App wiring) — LenisProvider wraps app, LenisFrameDriver wires into Canvas
- Scroll progress flows to Zustand store — any future `useFrame` can read `useScrollStore.getState().scrollProgress` without triggering re-renders
- Custom cursor registered — renders in App.tsx once added; no additional setup needed
- LenisFrameDriver must be rendered inside `<Canvas>` in SceneRoot.tsx or App.tsx Canvas child — this is the Plan 04 wiring task

---
*Phase: 01-foundation*
*Completed: 2026-03-02*
