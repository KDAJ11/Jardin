---
phase: 02-scene-skeleton
plan: 01
subsystem: ui
tags: [three.js, react-three-fiber, CatmullRomCurve3, camera, scroll, zustand, animation]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: useScrollStore (Zustand scroll store with getState pattern), SceneRoot Canvas, useExperienceTier hook
provides:
  - CameraRig component: CatmullRomCurve3 spline driving camera position from scroll progress 0.0 to 1.0
  - DebugPath component: gold wireframe tube visualizing the camera path (dev scaffolding)
  - SceneRoot now mounts CameraRig, DebugPath, axesHelper, ambientLight, gridHelper
affects: [03-art-direction, 04-html-overlay, 05-polish-deploy]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Module-scope Three.js objects (CURVE, CONTROL_POINTS) avoid recreation on every render"
    - "useScrollStore.getState().scrollProgress in useFrame — never the hook form — prevents re-renders"
    - "useRef for animation state (currentT, lookAtTarget) — never useState in Three.js animation loops"
    - "Geometry disposal via useEffect cleanup in useMemo components"

key-files:
  created:
    - src/components/canvas/CameraRig.tsx
  modified:
    - src/components/canvas/SceneRoot.tsx

key-decisions:
  - "LERP_FACTOR=0.05 chosen for luxurious scroll lag — Phase 3 may raise to 0.08 if transitions feel sluggish"
  - "lookAheadT = min(t + 0.01, 0.99) keeps camera facing forward along path without gimbal flip risk"
  - "DebugPath holds its own copy of the curve (not imported from CameraRig) — visual-only concern, easy to delete in Phase 3"
  - "TubeGeometry disposed in useEffect cleanup on DebugPath unmount — follows Phase 1 disposal convention"

patterns-established:
  - "Scroll-to-3D coupling: getState() in useFrame, not hook subscription"
  - "Module-scope curve definition: CURVE created once at import time, not per render"
  - "Debug geometry scaffolding: components marked with TODO Phase 3 comment for future cleanup"

requirements-completed: [HERO-01]

# Metrics
duration: 4min
completed: 2026-03-02
---

# Phase 2 Plan 01: Scene Skeleton - CameraRig Summary

**CatmullRomCurve3 S-curve camera rig with scroll-driven lerp (factor 0.05) mapping page scroll 0.0-1.0 to Z: +18 to -18, with gold wireframe debug tube and spatial reference helpers**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-02T15:32:33Z
- **Completed:** 2026-03-02T15:36:13Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- CameraRig component with 5-point CatmullRomCurve3 S-curve (Z: 18 to -18, cinematic Y lift to 4 at midpoint)
- Scroll-to-camera coupling via `useScrollStore.getState().scrollProgress` in `useFrame` — zero React re-renders
- Forward-facing camera lookAt: samples 0.01 ahead on curve, clamped at 0.99 to prevent end-of-path issues
- SceneRoot upgraded with debug scaffolding: gold wireframe DebugPath tube, axesHelper, ambientLight, gridHelper
- Build clean: TypeScript zero errors, `npm run build` exits 0

## Task Commits

Each task was committed atomically:

1. **Task 1: CameraRig component with CatmullRomCurve3 spline and scroll-driven lerp** - `99ab392` (feat)
2. **Task 2: Mount CameraRig in SceneRoot with debug geometry** - `c9ff12f` (feat)

**Plan metadata:** (to be added after final commit)

## Files Created/Modified
- `src/components/canvas/CameraRig.tsx` - Module-scope CURVE with 5 control points; useFrame reads scrollProgress via getState(); lerps currentT at 0.05 factor; camera.position set to curve.getPoint(lerpedT); lookAt 0.01 ahead
- `src/components/canvas/SceneRoot.tsx` - Imports and mounts CameraRig; adds DebugPath (TubeGeometry gold wireframe), axesHelper, ambientLight, gridHelper; DebugPath disposes geometry on unmount

## Decisions Made
- `LERP_FACTOR = 0.05` chosen to match the "luxurious lag" feel of Lenis scroll — Phase 3 art direction can raise to 0.08
- `lookAheadT = Math.min(t + 0.01, 0.99)` prevents camera from trying to sample beyond the curve end
- `CURVE` defined at module scope so Three.js allocates it once per module load, not per component render
- DebugPath holds its own separate curve instance (not re-exported from CameraRig) — keeps visual debug code self-contained and easy to delete in Phase 3
- TubeGeometry cleanup via `useEffect(() => () => tubeGeometry.dispose(), [tubeGeometry])` — follows the Phase 1 disposal convention

## Deviations from Plan

None - plan executed exactly as written.

The plan marked Task 1 as `tdd="true"` but the project has no test framework installed and the verification step specified `npx tsc --noEmit` (not a test runner). The component was written to spec and verified via TypeScript compilation, which is exactly what the plan's `<verify>` block specified.

## Issues Encountered

None. TypeScript compiled clean on first attempt. Build passed without errors. The TS6133 error seen during investigation was from a stash/pop cycle revealing a pre-existing but already-fixed issue in the committed codebase; the actual working tree was clean throughout.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- CameraRig is the structural backbone for all Phase 3 art direction work — camera position is now reliably scroll-driven
- Phase 3 can tune control points in CONTROL_POINTS array without touching any other code
- Phase 3 should remove DebugPath, axesHelper, and gridHelper (all marked with `// TODO Phase 3:` comment)
- LERP_FACTOR can be raised from 0.05 to 0.08 in Phase 3 if the lag feels too heavy against final geometry

---
*Phase: 02-scene-skeleton*
*Completed: 2026-03-02*
