---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: unknown
last_updated: "2026-03-02T17:25:19.449Z"
progress:
  total_phases: 5
  completed_phases: 5
  total_plans: 20
  completed_plans: 20
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-02)

**Core value:** Every visitor should feel like they're glimpsing a world-class escape — and immediately want to be part of it before it opens.
**Current focus:** Phase 5 — Postprocessing + QA; ALL PHASES COMPLETE

## Current Position

Phase: 5 of 5 (Postprocessing + QA) — COMPLETE
Plan: 3 of 3 complete
Status: Phase 5 Plan 03 complete — GitHub Pages deployment configured (vite base path, gh-pages deploy script, .env.example); build verified with /jardin-lagos/ asset subpaths; PLSH-01 + PLSH-02 satisfied; project deployment-ready
Last activity: 2026-03-02 — Phase 5 complete; all 5 phases, all 20 plans complete; QA checklist ready for owner; npm run deploy ready to push to gh-pages branch

Progress: [██████████] 100%

## Performance Metrics

**Velocity:**
- Total plans completed: 9 (Phase 3 Plan 01)
- Average duration: 7.0 min
- Total execution time: 0.64 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Foundation | 4 complete | 43 min | 11 min |
| 2. Scene Skeleton | 4 complete | 25 min | 6.3 min |
| 3. 3D Content | 1 complete | 2 min | 2 min |

**Recent Trend:**
- Last 5 plans: 02-02 (3 min), 02-03 (12 min), 02-04 (6 min), 03-01 (2 min)
- Trend: Stable

*Updated after each plan completion*
| Phase 03-3d-content P03 | 126 | 2 tasks | 2 files |
| Phase 03-3d-content P02 | 3 | 2 tasks | 2 files |
| Phase 03-3d-content P04 | 3 | 1 task | 1 file |
| Phase 03-3d-content P05 | 1 | 2 tasks | 2 files |
| Phase 04-html-overlay P03 | 3 | 2 tasks | 4 files |
| Phase 04-html-overlay P02 | 2 | 2 tasks | 3 files |
| Phase 04-html-overlay P01 | 3 | 2 tasks | 4 files |
| Phase 04-html-overlay P04 | 2 | 2 tasks | 3 files |
| Phase 05-postprocessing-qa P02 | 3 | 2 tasks | 4 files |
| Phase 05-postprocessing-qa P01 | 10 | 2 tasks | 4 files |
| Phase 05-postprocessing-qa P03 | 8 | 2 tasks | 4 files |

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
- [02-04]: import.meta.env.DEV guard inside useFrame (not wrapping hook call) — hook API stays unconditional, dev check is internal
- [02-04]: lastGeometries.current initialised to -1 as sentinel — skips first-interval false-positive growth check on initial mount
- [02-04]: DebugPath disposal confirmed from 02-01 — useMemo geometry + paired useEffect cleanup pattern established for all Phase 3 geometry
- [Phase 03-3d-content]: LERP_FACTOR raised from 0.05 to 0.08 for crisper section transitions against real geometry
- [Phase 03-3d-content]: CameraRig control point Z values aligned to SECTION_CONFIGS Z positions (18/6/-3/-10/-16) — camera now arrives AT each section at the correct scroll fraction
- [Phase 03-3d-content]: X drift reduced ±1.5 to ±1 — Phase 2 value too wide for 8-unit section geometry; ±1 retains parallax without camera drifting outside composition frame
- [Phase 03-3d-content]: 500-point Float32Array BufferGeometry chosen for HeroParticles — negligible GPU cost, depthWrite false for transparency correctness, component split into guard+inner for tier-gated hook safety
- [Phase 03-3d-content]: Single shared LatheGeometry for all 7 leaves — one geometry object keeps disposal simple; r3f manages mesh instances separately
- [Phase 03-3d-content]: phiLength=Math.PI (half-rotation) chosen for leaf silhouette — full revolution produces a revolved solid; half gives flat, organic leaf-like plane
- [Phase 03-3d-content]: heroPresence scale range 0.85-1.0 — leaves subtly shrink on scroll rather than disappearing, preserving smooth up-scroll return
- [03-04]: sectionPresence(progress, scrollStart, scrollEnd) peaks at scroll midpoint using Math.max(0, 1 - abs(progress-mid)/half) — reusable for any scroll-aware composition
- [03-04]: EdgesGeometry derived from another geometry must be explicitly disposed in its own useEffect — not included in parent geometry cleanup automatically
- [03-04]: LineBasicMaterial requires explicit .dispose() call — not automatically cleaned up by r3f's standard material system
- [03-04]: SectionMoments not mounted in SceneRoot in this plan — deliberate Wave 2 separation; Plans 02/03/04 run in parallel; Plan 05 integrates and removes SceneSections wireframes
- [03-05]: SceneSections function export removed entirely from SceneSection.tsx — file is now config-only; SectionConfig interface and SECTION_CONFIGS array retained for SceneLighting import
- [03-05]: SectionMoments placed between SceneLighting and HeroGeometry in Canvas children order — same position as original SceneSections; logical ordering preserved
- [Phase 04-html-overlay]: FloatingCTA z-index 50 — above canvas (0) and HTML overlay (1), below CustomCursor (9999) and Preloader (10000)
- [Phase 04-html-overlay]: CountdownTimer WAT via ISO 8601 offset +01:00 in Date constructor — TZ-agnostic, correct for all visitor timezones
- [Phase 04-html-overlay]: setInterval(tick, 60_000) for countdown — matches minutes-only display cadence, avoids 60x wasted renders from 1s interval
- [Phase 04-html-overlay]: Plain fetch chosen over @formspree/react SDK — zero extra dependency, same API surface
- [Phase 04-html-overlay]: WaitlistForm: VITE_FORMSPREE_ID warns in dev if unset, enters error state — does NOT crash so UI is testable without Formspree configured
- [Phase 04-html-overlay]: WaitlistForm success state replaces entire form section — animated SVG ring+checkmark, no toast/alert
- [04-01]: IntersectionObserver used over GSAP ScrollTrigger — Lenis virtualises scroll position; IntersectionObserver uses real DOM visibility, correct trigger for Lenis-driven pages
- [04-01]: gsap@3.12.7 exact pin (no caret) — consistent with all other production deps in this project
- [04-01]: Hero panel has no reveal animation — above the fold, must be visible immediately on load
- [04-01]: hasRevealed.current ref ensures one-shot reveal — no re-animation on scroll-back
- [Phase 04-html-overlay]: FloatingCTA placed as direct LenisProvider child (before canvas wrapper) — z-index:50 operates at root stacking context, never confined by position:relative containers
- [Phase 04-html-overlay]: HTML overlay minHeight changed from 500vh to 100vh — five 100vh section panels + waitlist section naturally define scroll height; 500vh was a Phase 1 placeholder
- [Phase 04-html-overlay]: section#section-waitlist wrapper in SectionOverlay — FloatingCTA scroll target id applied to outer wrapper, not inside WaitlistForm component itself
- [Phase 05-02]: main.tsx prefersReduced routing already correct — no modification needed
- [Phase 05-02]: reducedMotion guard is early return inside useFrame callback not around hook call — hooks-rules compliant
- [Phase 05-02]: Meshes remain mounted and visible under reduced motion — all content stays accessible, only animation ticks frozen
- [05-01]: @react-three/postprocessing 3.0.4 selected over plan-specified 2.21.0 — 2.21.0 does not exist on npm; 3.0.4 compatible with r3f@9 + three@0.183; identical API surface
- [05-01]: postprocessing 6.38.3 selected over plan-specified 6.36.4 — current stable, peer range covers three@0.183.2, no API changes affecting usage
- [05-01]: App.tsx owns contextLost state; SceneRoot propagates via onContextLost callback prop — Three.js errors prevented on dead canvas; CssFallback renders in same fixed container slot
- [05-01]: PostProcessing.tsx has no internal tier guard — guard at mount site (SceneRoot) keeps component testable in isolation; EffectComposer is last Canvas child
- [Phase 05-postprocessing-qa]: base: '/jardin-lagos/' in vite.config.ts prefixes all asset URLs for GitHub Pages subpath; change to '/' for custom domain
- [Phase 05-postprocessing-qa]: gh-pages@6.3.0 pinned exactly (no caret) per project policy; deploy script: npm run build && gh-pages -d dist
- [Phase 05-postprocessing-qa]: .env.example documents VITE_FORMSPREE_ID with formspree.io source URL and impact note — required for deployer onboarding

### Pending Todos

None yet.

### Blockers/Concerns

- Font licensing decision must happen in Phase 1, Week 1 — font selection must precede all design work; premium fonts (Canela, Tiempos) cost £75-200/domain
- Real photography/3D model delivery timeline from client is unknown — Phase 3 scope decisions depend on this
- Formspree custom sending domain (Resend/Postmark) must be configured in Phase 4 to avoid confirmation emails landing in spam
- June 1, 2026 is a hard deadline — if Phase 4 (3D content) runs long, cut scope in later pillar sections, not the deadline

## Session Continuity

Last session: 2026-03-02
Stopped at: Phase 5 Plan 03 complete — GitHub Pages deployment configured; vite.config.ts base path set, gh-pages@6.3.0 deploy script, .env.example created; all 5 phases complete; project is deployment-ready
Resume file: None
