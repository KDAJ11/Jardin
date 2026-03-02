---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: in-progress
last_updated: "2026-03-02T15:42:00Z"
progress:
  total_phases: 2
  completed_phases: 1
  total_plans: 8
  completed_plans: 7
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-02)

**Core value:** Every visitor should feel like they're glimpsing a world-class escape — and immediately want to be part of it before it opens.
**Current focus:** Phase 2 — Scene Skeleton (Phase 1 complete)

## Current Position

Phase: 2 of 5 (Scene Skeleton) — IN PROGRESS
Plan: 3 of 4 in current phase — COMPLETE
Status: Phase 2 Plan 02 complete — 5 wireframe section boxes + scroll-interpolated SceneLighting with pre-allocated Color objects; HERO-01 delivered
Last activity: 2026-03-02 — Plan 02 complete; SceneSection + SceneLighting built and committed; build exits 0

Progress: [████▒░░░░░] 25%

## Performance Metrics

**Velocity:**
- Total plans completed: 3 (Plan 04 pending checkpoint approval)
- Average duration: 7 min
- Total execution time: 0.43 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Foundation | 4 complete | 43 min | 11 min |
| 2. Scene Skeleton | 2 complete | 7 min | 3.5 min |

**Recent Trend:**
- Last 5 plans: 01-01 (7 min), 01-02 (7 min est), 01-03 (9 min), 01-04 (17 min incl. checkpoint), 02-01 (4 min)
- Trend: Stable

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [Roadmap]: GPU tier detection (PLSH-03) placed in Phase 1, not Phase 5 — must be in place before any scene content renders
- [Roadmap]: Phases 3 and 4 are parallel — HTML overlay has no WebGL dependency and can be built concurrently with 3D content
- [Roadmap]: Asset pipeline (DRACO + KTX2 compression) scoped to Phase 2 — established during scene skeleton before any art-directed 3D assets are committed
- [01-01]: React pinned to exact "19.2.4" (no caret) — r3f v9 requires react >=19 <19.3; caret risks breaking r3f on patch updates
- [01-01]: Zustand v5 mandatory pattern is curried create<T>()() — double parens required for TypeScript inference; single-paren form drops types
- [01-01]: All production dependency versions pinned exactly (no carets) — ensures reproducible builds across team/CI
- [01-02]: Async IIFE pattern in main.tsx — entire bootstrap is async so getGPUTier() is awaited before createRoot().render(), ensuring zero loading flash on first render
- [01-02]: Self-hosted GPU benchmarks at public/benchmarks/ — avoids CDN latency; all 16 JSON files copied from node_modules to public/
- [01-02]: Canvas stacking context: position fixed z-index 0 pointer-events none (canvas) / position relative z-index 1 (HTML overlay) — canonical architecture for all subsequent phases
- [01-03]: autoRaf: false in ReactLenis is mandatory when r3f is on the page — prevents competing RAF loops causing scroll jitter
- [01-03]: LenisFrameDriver uses useLenis() no-arg form inside Canvas (not ref forwarding) — simpler API, same result
- [01-03]: Scroll to Zustand via getState().setScroll() in useLenis callback — zero React re-renders on scroll events
- [01-03]: Cursor DOM manipulation via useRef direct style/class mutations — never useState for mouse position tracking
- [01-04]: Preloader uses CSS stroke-dashoffset on SVG <text> as Phase 1 placeholder — replace with <path> from Figma when vector assets available
- [01-04]: LenisRAFDriver encapsulated in SceneRoot (not just LenisProvider) — keeps Canvas component self-contained; functionally identical to LenisFrameDriver from Plan 03
- [01-04]: showPreloader useState(true) in App.tsx — Preloader is pure controlled component, App owns mount/unmount decision
- [01-04]: try/catch added around getGPUTier in main.tsx — on failure, defaults to tier 0 / static so React tree always mounts
- [Phase 02-scene-skeleton]: CssFallback import removed from App.tsx (noUnusedLocals: true); CssFallback.tsx retained for Phase 5 WebGL context loss
- [Phase 02-scene-skeleton]: --mobile-scroll written directly to documentElement (not React state) — zero re-renders on scroll, consistent with Lenis/Zustand pattern
- [02-01]: LERP_FACTOR=0.05 chosen for luxurious scroll lag — Phase 3 may raise to 0.08 if transitions feel sluggish against final geometry
- [02-01]: Module-scope CURVE constant avoids Three.js object recreation on every render — established pattern for all future Three.js components
- [02-01]: lookAheadT = min(t + 0.01, 0.99) keeps camera facing forward along path without gimbal flip risk at curve end
- [02-01]: DebugPath (TubeGeometry gold wireframe), axesHelper, gridHelper are dev scaffolding — all marked TODO Phase 3 for removal
- [02-02]: LIGHT_LERP=0.04 chosen slightly faster than CameraRig's 0.05 — lights lead the camera so atmosphere is in sync with composition changes
- [02-02]: SECTION_CONFIGS (in SceneSection.tsx) is single source of truth for both Z positions and lighting data — SceneLighting imports from SceneSection, no duplication
- [02-02]: Pre-allocate Color objects via useMemo, mutate in useFrame — never new Color() inside useFrame (heap allocation avoidance)

### Pending Todos

None yet.

### Blockers/Concerns

- Font licensing decision must happen in Phase 1, Week 1 — font selection must precede all design work; premium fonts (Canela, Tiempos) cost £75-200/domain
- Real photography/3D model delivery timeline from client is unknown — Phase 3 scope decisions depend on this
- Formspree custom sending domain (Resend/Postmark) must be configured in Phase 4 to avoid confirmation emails landing in spam
- June 1, 2026 is a hard deadline — if Phase 4 (3D content) runs long, cut scope in later pillar sections, not the deadline

## Session Continuity

Last session: 2026-03-02
Stopped at: Phase 2 Plan 02 complete — SceneSection (5 wireframe section volumes at Z 15/6/-3/-10/-16) and SceneLighting (scroll-interpolated ambient+directional lights, LIGHT_LERP 0.04) built; SceneRoot updated; TypeScript clean; build exits 0; ready for Phase 2 Plan 03
Resume file: None
