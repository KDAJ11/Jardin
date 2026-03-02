# Roadmap: Jardin Lagos 3D Hype Page

## Overview

Build a 3D immersive pre-launch hype page for Jardin Lagos, delivering a luxury hospitality experience that converts visitors into waitlist signups before the June 1, 2026 opening. The build follows a strict dependency chain: architectural foundation first, then scene skeleton and scroll coupling, then 3D content and HTML overlay in parallel, then postprocessing polish and cross-device QA. Every decision made in Phase 1 — canvas architecture, GPU tier detection, asset pipeline, preloader — locks in the structural integrity for everything that follows.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Project scaffold, single canvas architecture, GPU detection, Lenis scroll, preloader, and mobile fallback infrastructure
- [x] **Phase 2: Scene Skeleton** - Camera spline, lighting, section containers, scroll-to-camera coupling, and mobile CSS scene fallback
- [x] **Phase 3: 3D Content** - Botanical hero elements, particle system, pillar section 3D moments, and tuned camera transitions (parallel with Phase 4)
- [x] **Phase 4: HTML Overlay** - Section copy reveals, hover interactions, waitlist form, floating CTA, countdown timer, and submit confirmation (parallel with Phase 3) (completed 2026-03-02)
- [x] **Phase 5: Postprocessing + QA** - Bloom/vignette effects, reduced-motion fallback, cross-device profiling, and deployment (completed 2026-03-02)

## Phase Details

### Phase 1: Foundation
**Goal**: The technical bedrock is in place — every visitor gets the right experience tier, scroll is silky, and the preloader sets the brand tone before any 3D content exists
**Depends on**: Nothing (first phase)
**Requirements**: FOUND-01, FOUND-02, FOUND-03, FOUND-04, PLSH-03
**Success Criteria** (what must be TRUE):
  1. A visitor landing on the page sees the Jardin wordmark animate in as a cinematic preloader before any page content appears
  2. A desktop visitor moves a custom branded cursor that is visually distinct from the OS default
  3. Scrolling on any device feels physically smooth and momentum-based with no jank or stutter
  4. A visitor on a low-end device or with WebGL unavailable sees a polished CSS fallback — the luxury impression does not degrade to a broken page
  5. On page load, GPU tier is detected and logged; the experience tier (full / reduced / static) is determined before the first frame renders
**Plans**: 4 (01-01, 01-02, 01-03, 01-04 complete — pending human verification checkpoint)

### Phase 2: Scene Skeleton
**Goal**: The scroll-driven 3D architecture is structurally correct — the camera moves through a scene as the user scrolls, HTML content overlays it cleanly, and the mobile CSS scene is confirmed working before 3D art direction begins
**Depends on**: Phase 1
**Requirements**: HERO-01, HERO-04
**Success Criteria** (what must be TRUE):
  1. Scrolling from top to bottom of the page moves the camera along a visible 3D path through the scene — the coupling between scroll position and camera position is confirmed working
  2. HTML text and UI elements sit visually above the 3D canvas at all scroll positions with no z-index conflicts or pointer-event bleed-through
  3. On a mobile device below the WebGL threshold, a distinct animated CSS gradient + typography scene is rendered in place of the canvas — it looks intentional, not fallback-placeholder
  4. The Three.js renderer memory readout (`renderer.info.memory`) shows no growing geometry or texture count across repeated scroll passes — disposal is confirmed clean
**Plans**: 4 plans
Plans:
- [x] 02-01-PLAN.md — CameraRig: CatmullRomCurve3 spline + scroll-driven lerp coupling
- [x] 02-02-PLAN.md — Scene section containers (5 wireframe boxes) + per-section ambient/directional lighting
- [x] 02-03-PLAN.md — Mobile CSS scene: scroll-aware 5-panel gradient + parallax typography
- [x] 02-04-PLAN.md — Memory guard hook + disposal verification + Phase 2 human checkpoint

### Phase 3: 3D Content
**Goal**: The 3D scene has its full art-directed content — botanical hero geometry, particles, and four distinct pillar section 3D moments — with the camera tuned to arrive at each composition as the user scrolls
**Depends on**: Phase 2
**Requirements**: HERO-02, HERO-03, SECT-01, SECT-02
**Success Criteria** (what must be TRUE):
  1. The hero scene contains recognizable botanical geometry (floating leaves or organic forms referencing "Jardin") that responds to scroll with a cinematic drift — the garden concept is legible without a caption
  2. A particle system (floating dust or light points) is visible in the hero and adds atmospheric depth — it is subtle enough to feel ambient rather than decorative
  3. Scrolling through the page moves the camera through four distinct 3D moments — Restaurant, Spa, Event Centre, Rooftop — each with a different color, light, or texture identity that makes the section feel its own
  4. Camera transitions between sections feel continuous and cinematic — there are no jarring cuts or visible position snaps between waypoints
**Plans**: 5 plans
Plans:
- [x] 03-01-PLAN.md — Cleanup: remove Phase 2 debug helpers from SceneRoot; tune CameraRig LERP_FACTOR to 0.08 and align control points to SECTION_CONFIGS Z positions
- [x] 03-02-PLAN.md — HeroGeometry: 7 procedural botanical leaf forms (LatheGeometry) at hero z=15 with per-leaf float animation and scroll-aware scale (HERO-02)
- [x] 03-03-PLAN.md — HeroParticles: 500-point ambient dust field at hero zone; GPU tier guard (full only); scroll opacity fade (HERO-03)
- [x] 03-04-PLAN.md — SectionMoments: four distinct procedural compositions at restaurant/spa/events/rooftop Z positions — each with different geometry, color, and animation identity (SECT-02)
- [x] 03-05-PLAN.md — Wire-up: mount SectionMoments in SceneRoot; remove Phase 2 wireframe SceneSections; Phase 3 human verification checkpoint (SECT-01)

### Phase 4: HTML Overlay
**Goal**: The page has all its content — every section has copy, the waitlist capture is live and tested, the countdown is running, and the floating CTA is visible throughout the scroll journey
**Depends on**: Phase 2 (runs in parallel with Phase 3)
**Requirements**: SECT-03, SECT-04, WAIT-01, WAIT-02, WAIT-03, WAIT-04
**Success Criteria** (what must be TRUE):
  1. Scrolling each pillar section into view triggers a text reveal animation — headlines, body copy, or imagery animate in with a cinematic cadence, not an instant pop
  2. Hovering over a pillar card produces a perceptible micro-interaction (scale, glow, or parallax shift) that rewards the gesture without disrupting the layout
  3. A visitor can type their email into the waitlist form and submit it — the email lands in the Formspree dashboard and the confirmation email reaches their inbox (not spam)
  4. A floating "Join the List" button is visible at every scroll position throughout the page without obscuring critical content
  5. A countdown timer showing days, hours, and minutes to June 1, 2026 is visible and decrementing correctly in West Africa Time
  6. After a successful form submission, the visitor sees a confirmation animation that feels intentional — not a generic browser alert or a plain success message
**Plans**: 4 plans
Plans:
- [x] 04-01-PLAN.md — Section HTML overlay: GSAP scroll reveals + hover micro-interactions (SECT-03, SECT-04)
- [x] 04-02-PLAN.md — Waitlist form: Formspree submission + success animation (WAIT-01, WAIT-04)
- [x] 04-03-PLAN.md — FloatingCTA + CountdownTimer components (WAIT-02, WAIT-03)
- [x] 04-04-PLAN.md — App.tsx wiring + human verification checkpoint (all requirements)

### Phase 5: Postprocessing + QA
**Goal**: The experience is cinematic and production-ready — bloom and vignette elevate the 3D scene, accessibility requirements are met, the site loads within budget on Lagos 4G, and every critical device class is confirmed working before launch
**Depends on**: Phase 3, Phase 4
**Requirements**: PLSH-01, PLSH-02
**Success Criteria** (what must be TRUE):
  1. The 3D scene renders with bloom, vignette, and any section-specific effect modulation — the visual quality upgrade over Phase 3 baseline is immediately apparent when effects are toggled
  2. A visitor with `prefers-reduced-motion: reduce` enabled in their OS sees a static, non-animated version of the page — all content is still present and accessible
  3. On an iPhone 12 and a mid-range Android (Samsung A-series or equivalent), the page loads within 8 seconds on a simulated 4G connection and maintains above 50fps during scroll
  4. The WebGL context survives a `forceContextLoss()` test call without leaving a black screen — the static fallback image renders correctly on context failure
**Plans**: 3 plans
Plans:
- [x] 05-01-PLAN.md — Install @react-three/postprocessing; PostProcessing component (Bloom + Vignette, full tier only); wire CssFallback to WebGL context loss (PLSH-01)
- [x] 05-02-PLAN.md — Confirm prefers-reduced-motion tier routing; useReducedMotion hook; freeze 3D animation ticks in HeroGeometry, HeroParticles, SectionMoments (PLSH-02)
- [x] 05-03-PLAN.md — GitHub Pages deployment config (vite base path, gh-pages script, .env.example); cross-device QA human checkpoint (PLSH-01, PLSH-02)

## Progress

**Execution Order:**
Phases execute in dependency order: 1 → 2 → (3 and 4 in parallel) → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 4/4 | Complete   | 2026-03-02 |
| 2. Scene Skeleton | 4/4 | Complete   | 2026-03-02 |
| 3. 3D Content | 5/5 | Complete   | 2026-03-02 |
| 4. HTML Overlay | 4/4 | Complete   | 2026-03-02 |
| 5. Postprocessing + QA | 3/3 | Complete   | 2026-03-02 |
