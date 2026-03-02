---
phase: 02-scene-skeleton
plan: 02
subsystem: ui
tags: [three.js, react-three-fiber, lighting, scroll, zustand, Color, lerp, wireframe]

# Dependency graph
requires:
  - phase: 02-scene-skeleton
    plan: 01
    provides: CameraRig with CatmullRomCurve3 defining Z control points (18, 9, 0, -9, -18); SceneRoot Canvas; useScrollStore getState pattern
  - phase: 01-foundation
    provides: useScrollStore (scrollProgress 0–1), brand color tokens (void/forest/sage/gold/ivory/stone), Canvas architecture
provides:
  - SceneSection.tsx: SectionConfig interface, SECTION_CONFIGS array (5 entries with z/lightColor/accentColor/scrollStart/scrollEnd), SceneSections wireframe placeholder component
  - SceneLighting.tsx: scroll-interpolated ambient + directional lights reading SECTION_CONFIGS; useMemo Color pre-allocation; LIGHT_LERP 0.04
  - SceneRoot updated: mounts SceneLighting + SceneSections; removes standalone ambientLight
affects: [03-art-direction, 04-html-overlay, 05-polish-deploy]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Pre-allocate Color objects via useMemo — never new Color() inside useFrame"
    - "Direct ref mutation for light color: ambientRef.current.color.copy(current) — not React state"
    - "SECTION_CONFIGS as single source of truth for Z positions, scroll ranges, and light colors"
    - "Wireframe boxGeometry as deliberate placeholder signal — no dispose needed (r3f handles it)"

key-files:
  created:
    - src/components/canvas/SceneSection.tsx
    - src/components/canvas/SceneLighting.tsx
  modified:
    - src/components/canvas/SceneRoot.tsx

key-decisions:
  - "LIGHT_LERP=0.04 chosen to be slightly faster than CameraRig's 0.05 — lights lead the camera, keeping atmosphere ahead of composition"
  - "SECTION_CONFIGS is the single source of truth for both Z positions and lighting data — SceneLighting imports it from SceneSection rather than duplicating Z values"
  - "5 sections (not 4 as plan title says) — hero/restaurant/spa/events/rooftop — matches CameraRig's 5 control points"
  - "Box dimensions [8, 5, 6] chosen to be visible from the camera path without dominating the composition"

patterns-established:
  - "Light color interpolation: useMemo Color objects + useRef light refs + useFrame lerp — established for all subsequent lighting work"
  - "SECTION_CONFIGS array: imported by both scene geometry and lighting — avoids duplication of Z/scroll range values"

requirements-completed: [HERO-01]

# Metrics
duration: 3min
completed: 2026-03-02
---

# Phase 2 Plan 02: Scene Skeleton - Section Volumes and Lighting Summary

**5 wireframe section placeholders at Z positions 15/6/-3/-10/-16 with scroll-interpolated ambient+directional lights using pre-allocated Three.js Color objects lerped at factor 0.04**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-02T15:40:38Z
- **Completed:** 2026-03-02T15:43:38Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- SECTION_CONFIGS array: 5 named sections (hero/restaurant/spa/events/rooftop) with Z positions aligning to CameraRig control point depths, brand palette light colors, and scroll progress ranges
- SceneSections component: wireframe boxGeometry [8x5x6] at each section Z, using accentColor as wireframe tint — visually distinct and clearly "placeholder"
- SceneLighting: ambient + directional lights interpolated per-frame from SECTION_CONFIGS data; useMemo Color pre-allocation prevents heap allocation in the render loop; LIGHT_LERP=0.04 keeps lighting slightly ahead of camera
- SceneRoot updated: mounts SceneLighting and SceneSections; removes the standalone ambientLight from 02-01 (SceneLighting owns all scene lighting now)
- Build clean: TypeScript zero errors, `npm run build` exits 0

## Task Commits

Each task was committed atomically:

1. **Task 1: SceneSection placeholder boxes at section Z positions** - `91814be` (feat)
2. **Task 2: SceneLighting scroll-interpolated lights + mount in SceneRoot** - `d316743` (feat)

**Plan metadata:** (to be added after final commit)

## Files Created/Modified
- `src/components/canvas/SceneSection.tsx` - SectionConfig interface; SECTION_CONFIGS (5 sections: hero z=15, restaurant z=6, spa z=-3, events z=-10, rooftop z=-16); SceneSections wireframe boxes at each z position
- `src/components/canvas/SceneLighting.tsx` - useMemo Color pre-allocation for 4 Color objects; useRef for ambientLight + directionalLight; useFrame reads scrollProgress via getState(), finds active section, lerps colors at 0.04; static secondary fill at forest green constant
- `src/components/canvas/SceneRoot.tsx` - Added SceneSections + SceneLighting imports and mounts; removed standalone ambientLight

## Decisions Made
- `LIGHT_LERP = 0.04` is slightly faster than `CameraRig`'s `LERP_FACTOR = 0.05` — lighting arrives at its destination colour before the camera arrives at its destination position, keeping atmosphere in sync with composition changes
- `SECTION_CONFIGS` in SceneSection.tsx is imported by SceneLighting.tsx — a single source of truth for both the geometry positions and the lighting data; no Z values or scroll ranges are duplicated
- The plan described "4 named sections" but the spec and CameraRig both use 5 control points — hero/restaurant/spa/events/rooftop were all present in the plan's SECTION_CONFIGS definition; the count of 5 was used as specified
- Box dimensions `[8, 5, 6]` (width/height/depth) sized to be clearly visible from the camera path at each depth without visually overpowering the scene

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. TypeScript compiled clean on first attempt. Build passed without errors.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Section Z positions and SECTION_CONFIGS are ready for Phase 3 to inherit unchanged
- Phase 3 replaces boxGeometry children with real botanical geometry; position/key structure stays
- Phase 3 should remove DebugPath, axesHelper, gridHelper (all marked with TODO Phase 3 comment in SceneRoot)
- LIGHT_LERP can be tuned in SceneLighting.tsx (currently 0.04) if transition timing feels wrong against final geometry
- The secondary static fill light (forest green, no ref) can be given a ref in Phase 5 if dynamic shadow effects are needed

---
*Phase: 02-scene-skeleton*
*Completed: 2026-03-02*
