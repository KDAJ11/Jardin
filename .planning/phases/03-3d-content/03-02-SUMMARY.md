---
phase: 03-3d-content
plan: 02
subsystem: ui
tags: [three.js, react-three-fiber, LatheGeometry, BufferGeometry, animation, scroll]

# Dependency graph
requires:
  - phase: 03-3d-content
    provides: Clean SceneRoot (no debug scaffolding); CameraRig with LERP_FACTOR=0.08 aligned to SECTION_CONFIGS Z positions; build exits 0
  - phase: 02-scene-skeleton
    provides: SceneSections wireframe boxes at canonical Z positions; SceneLighting with SECTION_CONFIGS-driven colored directional light; MemoryGuard for geometry leak detection
provides:
  - HeroGeometry component: 7 botanical leaf meshes via LatheGeometry half-rotation profile at hero Z=15
  - Scroll-aware presence scale: leaves at full scale when scrollProgress=0, fade to 85% by scrollProgress=0.3
  - Slow per-leaf animation: Y-axis rotation + vertical sine bob with individual phase offsets
  - Full disposal: single geometry + 7 materials disposed via paired useEffect cleanups
  - SceneRoot updated to mount HeroGeometry between SceneSections and MemoryGuard
affects: [03-3d-content, 04-html-overlay]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Single shared LatheGeometry reused across all 7 mesh instances — one geometry object, multiple r3f <mesh> elements"
    - "Half-rotation LatheGeometry (phiLength=Math.PI) produces botanical leaf silhouette from 6-point 2D profile curve"
    - "Per-material array disposal: materials.forEach(m => m.dispose()) in useEffect cleanup"
    - "heroPresence = Math.max(0, 1 - scrollProgress / 0.3) — compact scroll-fade formula reading getState() in useFrame"

key-files:
  created:
    - src/components/canvas/HeroGeometry.tsx
  modified:
    - src/components/canvas/SceneRoot.tsx

key-decisions:
  - "Single shared LatheGeometry for all 7 leaves — one geometry object keeps disposal simple and draw call geometry tight; r3f manages mesh instances separately"
  - "phiLength=Math.PI (half-rotation) chosen for leaf silhouette — full revolution would produce a revolved solid; half gives a flat, organic leaf-like plane"
  - "heroPresence divisor=0.3 (not 0.2 from hero scrollEnd) — gradual fade starts immediately at scroll onset, reaching fully hidden at 30% scroll; provides parallax feel rather than hard cut"
  - "Scale range 0.85–1.0 (not 0–1) — leaves never fully disappear on scale alone; they shrink subtly, keeping hero identity without abrupt pop-out if user returns to top"
  - "Alternating Y rotation direction per leaf (i % 2 === 0) — prevents all leaves rotating identically, adds organic variety without extra config"

patterns-established:
  - "Scroll-aware presence: heroPresence = Math.max(0, 1 - scrollProgress / fadeWindow) — reusable formula for any section's fade logic"
  - "Array disposal pattern: materials.forEach(m => m.dispose()) in paired useEffect — standard for multi-material components"

requirements-completed: [HERO-02]

# Metrics
duration: 3min
completed: 2026-03-02
---

# Phase 3 Plan 02: HeroGeometry Summary

**7 botanical leaf forms built from LatheGeometry half-rotation profiles at hero Z=15, with per-leaf float animation and scroll-aware presence scale reading Zustand getState() in useFrame**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-02T16:23:20Z
- **Completed:** 2026-03-02T16:26:22Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- HeroGeometry.tsx created with 7 leaf meshes using a single shared LatheGeometry (half-rotation, phiLength=PI) and 7 individual MeshStandardMaterial instances across the sage-to-forest color spectrum, with one gold accent leaf (#c9a96e)
- Scroll-aware heroPresence scale: reads scrollProgress via useScrollStore.getState() in useFrame (zero re-renders), leaves at full scale at scroll=0 and 85% scale by scroll=0.3
- Full disposal coverage: single geometry disposed via useEffect, all 7 materials disposed via forEach in a second useEffect
- SceneRoot updated to import and mount HeroGeometry between SceneSections and MemoryGuard
- Build exits 0 with zero TypeScript errors; chunk size warning is pre-existing Three.js baseline

## Task Commits

Each task was committed atomically:

1. **Task 1: HeroGeometry component — procedural botanical leaf forms** - `a42d3d2` (feat)
2. **Task 2: Mount HeroGeometry in SceneRoot** - `aaa7483` (feat)

**Plan metadata:** (pending — created below)

## Files Created/Modified
- `src/components/canvas/HeroGeometry.tsx` - 7-leaf botanical cluster: LatheGeometry half-rotation, per-leaf MeshStandardMaterial, float animation (Y rotation + sine bob), scroll-aware scale, disposal useEffects
- `src/components/canvas/SceneRoot.tsx` - Added HeroGeometry import and JSX mount between SceneSections and MemoryGuard

## Decisions Made
- Single shared LatheGeometry for all 7 leaves keeps the component simple and disposal unambiguous — one geo.dispose() covers all meshes. r3f handles per-mesh transforms separately.
- phiLength=Math.PI (half-rotation) produces a flat, leaf-like form rather than a fully revolved solid, which would look like a pod or capsule instead of a leaf.
- heroPresence divisor set to 0.3 (slightly past the hero scrollEnd of 0.2) so the fade begins immediately as the user starts scrolling and completes naturally before the restaurant section fully enters frame.
- Scale range 0.85–1.0 rather than 0–1 — leaves subtly shrink rather than disappearing entirely; if user scrolls back to top the transition is smooth in both directions without a pop.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Hero zone now has visible, animated botanical geometry; CameraRig arrives at Z=15 (hero) on scroll=0 so composition is framed correctly
- MemoryGuard will report geometry count in dev — expect exactly 1 geometry across scroll cycles (shared LatheGeometry); 7 materials
- Phase 3 Plan 03 (restaurant/spa section geometry) can begin with the same disposal pattern established here
- Build exits 0; no new warnings introduced

---
*Phase: 03-3d-content*
*Completed: 2026-03-02*

## Self-Check: PASSED

- FOUND: src/components/canvas/HeroGeometry.tsx
- FOUND: src/components/canvas/SceneRoot.tsx
- FOUND: .planning/phases/03-3d-content/03-02-SUMMARY.md
- FOUND: a42d3d2 (Task 1 commit)
- FOUND: aaa7483 (Task 2 commit)
