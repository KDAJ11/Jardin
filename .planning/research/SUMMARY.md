# Research Summary — Jardin Lagos Hype Page

**Synthesized:** 2026-03-02
**Sources:** STACK.md, FEATURES.md, ARCHITECTURE.md, PITFALLS.md
**Target launch:** June 1, 2026 (~3 months from research date)
**Audience:** Victoria Island, Lagos — mobile-first, high-income, design-literate

---

## Executive Summary

Jardin Lagos is a pre-launch luxury hospitality hype page requiring a 3D immersive experience
comparable to reference brands like Aman Resorts, Nobu, and Cipriani. The research confirms that
the winning approach for this category is a single full-viewport WebGL canvas driven by scroll
position, with React HTML content overlaid on top — not embedded inside — the 3D scene. This is
the established pattern for every Awwwards-level 3D site and is the only architecture that scales
reliably across desktop and mobile without context loss or z-index chaos.

The core technical stack is non-negotiable: React 19 + Vite 6 + react-three-fiber + GSAP
ScrollTrigger + Lenis smooth scroll. These are the tools the creative web community has converged
on for this exact type of project. The primary risk is not technology selection — it is execution
discipline: mobile performance (device tier detection, DPR capping, iOS texture limits), loading
time (asset compression pipeline), and avoiding over-engineering the 3D scene at the expense of
conversion and deadline.

The luxury aesthetic is achieved through restraint, not complexity. A single well-lit 3D element
with subtle bloom, a cinematic preloader, extreme typographic whitespace, and precise serif
typography will outperform a technically elaborate scene that ships late or performs poorly on
mobile. The Lagos audience is heavily mobile-first; the 3D experience must degrade gracefully to
a CSS gradient fallback on low-tier devices without breaking the luxury impression.

---

## Recommended Stack

| Layer | Technology | Version | Key Decision |
|-------|------------|---------|--------------|
| Framework | React | ^19.0.0 | Concurrent mode; r3f requires it |
| Build | Vite | ^6.x | Fastest HMR; Rollup tree-shaking for Three.js |
| Language | TypeScript | ^5.5+ | Three.js types excellent; catches scene graph errors |
| 3D renderer | Three.js | ^0.169.0 | Non-negotiable foundation |
| 3D / React bridge | @react-three/fiber | ^8.17+ | Declarative scene graph; Suspense for assets |
| 3D helpers | @react-three/drei | ^9.x | useGLTF, ScrollControls, Environment, Float |
| Post-processing | @react-three/postprocessing | ^2.x | Bloom, DOF, Vignette — single-pass perf |
| Timeline animation | GSAP + @gsap/react | ^3.12+ | Camera tweens, scroll orchestration, timeline control |
| Component animation | Framer Motion | ^11.x | Overlay mount/unmount, form states (not 3D) |
| Smooth scroll | Lenis | ^1.1.x | Lighter than Locomotive Scroll; pairs with ScrollTrigger |
| Styling | Tailwind CSS | ^3.4.x | Use v3, not v4 — v4 config model changed |
| Email capture | Formspree | — | Zero backend; webhook to Kit/Mailchimp if needed |
| Deployment | Vercel | — | Best African CDN presence; zero-config Vite support |
| 3D compression | DRACO + KTX2 | — | 70-85% asset size reduction; mandatory |
| Fallback images | vite-imagetools + WebP | ^7.x | Build-time WebP/AVIF conversion |
| State (scroll) | Zustand | — | getState() in useFrame avoids React re-renders at 60fps |

**GSAP vs Framer Motion division of responsibility:**
GSAP owns camera, scroll timeline, all Three.js transitions. Framer Motion owns React component
enter/exit animations (modals, overlays, form states). They do not compete.

**Tailwind v3 not v4:** v4 is production-ready but introduced breaking config changes. For a
3-month deadline in March 2026, v3.4.x is the correct choice.

**Verify all versions before installing** — research training cutoff is August 2025; run
`npm info <package> version` for each package.

---

## Table Stakes Features

Features every elite luxury hospitality site has. Their absence signals amateur execution before
a visitor reads a word.

| Feature | Complexity | Implementation Note |
|---------|------------|---------------------|
| Full-viewport hero with motion | Medium | 3D scene; static heroes feel like brochures |
| Serif display typography | Low | Cormorant Garamond (free) or licensed premium (Canela, Tiempos) |
| Dark or off-white palette | Low | Never pure #000 or #FFF — always tinted (charcoal, warm ivory) |
| Extreme whitespace / negative space | Low | 120px+ section padding desktop; line-height 1.6-2.0 |
| Smooth scroll with section pacing | Medium | Lenis + GSAP ScrollTrigger |
| Subtle fade/reveal on scroll | Medium | Y-translate + opacity; 800-1200ms ease-out |
| Single clear CTA | Low | "Join the List" — never "SIGN UP NOW" |
| Minimal navigation | Low | Max 4 items; never a megamenu; prefer hamburger-only |
| Brand logo treated as art | Low | Large, centered, unhurried — space around it matters |
| Section titles as statements | Low | "A table for what matters" not "Our Restaurant" |
| High-fidelity placeholder visuals | Medium | Unsplash + CSS grain texture + color grading |
| Fully responsive | Medium | Mobile is a distinct experience, not a shrunk desktop |
| Quiet footer | Low | Location + "Coming Soon" — not a sitemap |
| Tasteful loading indicator | Low | Brand lettermark animation or progress line — not a spinner |

---

## Top Differentiators

Features that separate the top 5% and create the "how did they do that?" moment.

**Invest in these — high confidence they will earn press and word-of-mouth:**

| Feature | Impact | Build Effort | Decision |
|---------|--------|--------------|----------|
| Explorable 3D environment (react-three-fiber) | Very High | Very High | Core differentiator for Jardin — build first |
| Cinematic preloader / intro sequence | High | Medium | Sets tone for entire experience; brand mark dissolve |
| Grain / film texture overlay | High | Low | Transforms placeholder photography immediately |
| Scroll-triggered section reveals (GSAP) | High | Medium | Expected by target audience; not optional |
| Per-pillar section visual identity | High | Medium | Restaurant / Spa / Event / Rooftop each distinct |
| Custom cursor (desktop only) | Medium | Low | Signals craft; subtle magnetic pull on CTAs |
| Luxury countdown timer | Medium | Low | Typographic statement, not a widget |
| Micro-interaction on CTA hover | Medium | Low | Border draws, fill slides — 300ms CSS transition |

**Defer to post-launch if time-constrained:**

- Opt-in ambient sound — needs audio asset; skip if asset is not ready by week 8
- Mobile gyroscope parallax — progressive enhancement only
- Lottie botanical illustration — only if motion design asset is ready

**Explicitly do not build (anti-features that destroy luxury perception):**
- Email popup overlay
- Chatbot / support widget
- Social proof widgets (star ratings, follower counts)
- Sticky header that shrinks aggressively
- Bright accent colors on CTAs (orange, red, green)
- Generic Google Maps embed
- Autoplay audio or video with sound

---

## Architecture Decisions

### Single Canvas, Fixed Position

**The most important decision in the entire project.**

Use ONE Three.js scene with one persistent `<Canvas>` mounted at `position: fixed; top: 0; left:
0; width: 100vw; height: 100vh`. This canvas never unmounts. The HTML content (text, CTAs,
forms) lives in a normal scroll container above it at `z-index: 1`. The canvas sits at `z-index:
0` with `pointer-events: none`.

Do NOT create one canvas per section. Browsers cap WebGL contexts at 8-16; multiple canvases
cause context loss on mobile.

### Scroll Coupling Pattern

Scroll position drives the 3D scene through a strict unidirectional data flow:

```
Native scroll event
  -> Zustand ScrollStore (scrollProgress: 0.0–1.0)
  -> useFrame() reads via getState() — no React re-renders
  -> Camera lerps along CatmullRom spline
  -> Section objects animate per-frame
  -> PostProcessing modulates per section
```

**Never write scroll values to React state on every frame.** Use Zustand's `getState()` inside
`useFrame()` — this reads the current value without triggering a React subscription or re-render.
At 60fps, React re-renders on scroll = 3,600 re-renders per minute = destroyed performance.

### Camera Path

A `THREE.CatmullRomCurve3` spline with one waypoint per section. As scroll progresses from 0 to
1, the camera lerps along the spline. This produces the "fly-through" luxury feel without scene
swaps or jarring transitions.

### HTML Overlay Pattern

Primary UI (section copy, CTAs, navigation, forms) lives in the HTML layer, not inside r3f's
`<Html>` component. The `<Html>` component from drei is reserved only for 3D-anchored labels
(product callouts). This avoids z-index conflicts and performance issues at scale.

### Asset Pipeline

| Asset Type | Format | Target Size | Tooling |
|------------|--------|-------------|---------|
| 3D models | DRACO GLTF (.glb) | <1MB per model | gltf-transform |
| Textures (color/albedo) | KTX2 + Basis Universal | ~75% smaller than PNG | basisu |
| HDR environment map | KTX2 (.ktx2) | <300KB (from 15MB .hdr) | basisu |
| HTML images | WebP / AVIF | <200KB per image | vite-imagetools |
| JS bundles | Brotli compressed | <350KB Three.js chunk gzipped | vite-plugin-compression |

Total compressed 3D asset payload for initial load: target <3MB.

### Mobile Fallback Architecture

Three tiers, detected at runtime via `detect-gpu`:

| Tier | Trigger | Experience |
|------|---------|-----------|
| Full | Desktop, GPU tier 2+ | All effects, full poly, postprocessing on |
| Reduced | Mobile mid-range / GPU tier 1 | Simplified scene, no bloom/chromatic aberration |
| Static | GPU tier 0, prefers-reduced-motion, WebGL failure | CSS gradient hero + static image + all HTML still functional |

The 3D canvas is lazy-loaded so the headline, CTA, and form render immediately regardless of
WebGL load time.

### State Management

Zustand only — not Redux, not React Context. Context causes re-renders; at 60fps scroll, Context
would trigger thousands of re-renders per second. Zustand's `getState()` inside `useFrame()`
breaks the re-render cycle entirely.

### Directory Structure

```
src/
  components/
    canvas/      # All R3F (WebGL) components — SceneRoot, sections, camera, PostFX
    html/        # All React (DOM) components — overlays, text, forms, navigation
  stores/        # Zustand scroll store, UI store
  hooks/         # useScrollProgress, useSectionRange, useGPUTier
  lib/           # cameraPath.ts, sectionConfig.ts, lerpUtils.ts, device-tier.ts
```

---

## Watch Out For

Top 5 critical pitfalls with prevention strategy.

**C1 — Three.js Memory Leaks (CRITICAL)**
Every geometry, material, and texture lives on the GPU until explicitly disposed. React's GC
does not reach GPU memory. On mobile this crashes the tab mid-session — the worst possible
luxury impression.
Prevention: Establish `useEffect` disposal cleanup in the first component built. Use drei's
`<Dispose />` helper. Monitor `renderer.info.memory` during development.

**C2 — iOS Safari WebGL Context Loss (CRITICAL)**
iOS enforces a ~256-512MB WebGL memory budget. Exceeding it kills the context; the canvas goes
black with no automatic recovery. High-res HDR environment maps and uncompressed textures are the
primary cause.
Prevention: Single canvas from Day 1. Compress all textures to KTX2. Cap environment map at
`<Environment resolution={256}>` on mobile. Wire up `webglcontextlost` handler on first Canvas
instantiation. Test on iPhone 12 (not just Pro models) at every milestone.

**C3 — Scroll Jank from Main Thread Blocking (CRITICAL)**
Three.js `renderer.render()` runs on the main thread. A complex scene blocks scroll events,
making the experience feel sluggish — the opposite of "serene luxury."
Prevention: Keep mobile draw calls <50 (`renderer.info.render.calls`). Throttle all Three.js
updates to `useFrame()` — never in raw scroll event listeners. Use drei's `<AdaptiveDpr>` to
auto-reduce pixel ratio under frame rate pressure.

**C4 — Loading Time Destroying the First Impression (CRITICAL)**
Unoptimized GLTF + HDR assets commonly produce 15-40MB initial payloads. On Lagos 4G (10-15
Mbps median), this is 10-15 seconds of loading. Luxury brands do not make users wait.
Prevention: Set a hard budget of <3MB compressed for initial 3D assets. Run `gltf-transform
optimize` and `basisu` on all assets before committing. Lazy-load the Canvas so HTML renders
immediately. Show a luxury branded loading screen — the loading experience is part of the brand.

**C5 — GSAP and r3f Animation Conflicts (MODERATE)**
GSAP and r3f both use `requestAnimationFrame` independently. If GSAP writes directly to Three.js
object properties that `useFrame` also writes, race conditions produce stutter and snap-back.
Prevention: Single responsibility rule. GSAP owns DOM/CSS. `useFrame` owns all Three.js object
state. For scroll-driven 3D, GSAP writes to a `ref`; `useFrame` reads the `ref` per frame.

**C6 — Over-Engineering the 3D Scene (MODERATE)**
The impulse to build the most technically impressive scene possible will consume the entire
timeline, leaving no time for conversion, copy, and cross-device QA. Complexity signals effort;
restraint signals confidence.
Prevention: Define a 3D complexity budget before writing a line of Three.js: maximum draw calls,
maximum triangles, maximum shader complexity. One well-lit object + subtle particles +
postprocessing beats a feature-complete scene that ships in August.

**Additional pitfalls to budget time for:**
- Font licensing: premium foundry fonts (Canela, Tiempos, Domaine) cost £75-200/domain. Budget
  this in Phase 1 — font selection must precede all design work.
- Asset swap workflow: create a centralized `src/assets/config.ts` manifest on Day 1. When real
  photography arrives 2-4 weeks before launch, swap one config file — not 50 component files.
- Email deliverability: test Formspree confirmation emails from Day 1 of integration. They land
  in spam by default unless a custom sending domain (Resend/Postmark) is configured.
- DPR not capped: use `<Canvas dpr={[1, 2]}>` from first instantiation. iPhone at 3x DPR
  renders a 6.2-megapixel canvas at 60fps — a primary cause of thermal throttle on mobile.

---

## Build Order Recommendation

Phase sequence derived from architectural dependencies. Phases 1-3 are strictly sequential. Phase
5 is largely parallel with Phase 4. Do not begin postprocessing tuning (Phase 6) until scene
content is stable.

**Phase 1: Foundation (Week 1-2)**
Scaffold Vite + React + TypeScript. Mount single `<Canvas>` at fixed position. Implement Zustand
scroll store. Wire scroll listener to store. Set up CSS overlay architecture (canvas at z:0,
HTML scroll container at z:1). Detect GPU tier. Cap DPR to `[1, 2]`. Wire `webglcontextlost`
handler with static image fallback. Set up asset manifest (`src/assets/config.ts`). License and
preload typography. Establish Three.js disposal pattern in first component.
Rationale: Every subsequent phase depends on the canvas architecture and scroll store being
correct. GPU tier detection must be in place before any scene content is added. Disposal and
context-loss handling retrofitted later is expensive.

**Phase 2: Scene Skeleton (Week 2-3)**
SceneRoot with layered Suspense. Camera + CatmullRom spline (placeholder waypoints). Global
lighting + HDR environment. Section containers positioned at spline waypoints. HTML overlay
sections with sticky positioning. Preloader (brand lettermark animation). Progress indicator.
Rationale: Validates the scroll-to-camera coupling before content is added. The preloader is the
brand's first impression — it must be designed early, not retrofitted.

**Phase 3: Asset Pipeline (Week 3-4)**
Configure DRACO and KTX2 loaders. Establish `gltf-transform optimize` + `basisu` compression
workflow. Placeholder GLTF models compressed and imported. LOD switching logic via detect-gpu
tier. Formspree form integration + deliverability test.
Rationale: Asset compression is a pipeline, not a one-time task. Establish it early so every
asset committed is production-ready. Deliverability test on email must happen now, not at launch.

**Phase 4: 3D Section Content (Week 4-8)**
Hero scene: abstract botanical 3D element, scroll-driven reveal. Restaurant, Spa, Event, Rooftop
pillar sections with distinct color/texture identity per section. Camera spline waypoints tuned
to final section composition. Particle systems (instanced mesh). Section-to-section camera
transitions.
Rationale: Most time-consuming phase. Strictly enforce the 3D complexity budget. If hero section
is not complete by Week 6, cut scope in later sections — not the deadline.

**Phase 5: HTML Overlay Content (Week 5-8, parallel with Phase 4)**
Section copy and typography (every headline is a design element). Navigation. CTA buttons and
waitlist form embedded in hero and page end. Countdown timer (client-side, WAT timezone). Grain
texture overlay. Framer Motion entrance animations for text. Custom cursor (desktop). Mobile
sticky CTA bar.
Rationale: HTML layer has no WebGL dependencies and can be built in parallel. Grain overlay is
the highest-value/lowest-effort visual upgrade for placeholder photography.

**Phase 6: Postprocessing and Polish (Week 8-10)**
Bloom, chromatic aberration, vignette, film grain via @react-three/postprocessing. Section-
specific effect modulation (bloom intensity varies by section). Per-pillar color/texture shift
transitions. Scroll-velocity-sensitive animations. Micro-interactions (CTA hover, cursor
magnetic pull). Opt-in ambient audio if audio asset is ready.
Rationale: Postprocessing must be tuned against final scene content. Bloom thresholds on
placeholder geometry is wasted work. This phase is also where scope cuts happen if Phase 4 ran
long.

**Phase 7: Performance Hardening (Week 10-11)**
Mobile profiling on real devices (iPhone 12, mid-range Android). Draw call audit (`renderer.info`
targets). Geometry merging for static elements. Texture atlas consolidation. Bundle splitting +
preload hints. Lighthouse / Core Web Vitals pass. `renderer.forceContextLoss()` QA test.
Rationale: Performance hardening is a dedicated phase, not an afterthought. The Lagos 4G audience
will not return if the first load takes 10 seconds.

**Phase 8: Accessibility and Cross-Browser QA (Week 11-12)**
`prefers-reduced-motion` — serve static fallback immediately. Keyboard navigation for HTML
overlay. ARIA labels on all interactive elements. Safari WebGL quirk fixes. Cookie banner
(minimal, ghost button style). Final Formspree deliverability confirmation. Soft launch.
Rationale: `prefers-reduced-motion` is a non-negotiable accessibility and reputational
requirement for a luxury brand. Safari is the primary browser for the iOS-heavy Lagos audience.

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack selection | HIGH | Library choices are well-established; r3f + GSAP + Lenis is the confirmed pattern for this category |
| Feature priorities | HIGH | Luxury hospitality patterns consistent across 6+ reference brands over multiple years |
| Architecture patterns | HIGH | Single-canvas, scroll-coupling, zustand+useFrame are documented and community-validated |
| Pitfalls | HIGH | iOS WebGL limits, memory leak patterns, and GSAP/r3f conflicts are confirmed production failure modes |
| Exact package versions | LOW | Research cutoff August 2025; current date March 2026; verify all versions via `npm info` before installing |
| Real asset availability | UNKNOWN | Architecture assumes placeholder-first; timeline depends on when real photography and 3D models are ready |
| Lagos network/device distribution | MEDIUM | Victoria Island 4G coverage assumed; actual device tier distribution of target audience unverified |

**Overall confidence: HIGH** for architectural and strategic decisions. LOW for exact version
numbers. Verify versions; the architecture recommendations hold regardless of minor bumps.

**Gaps requiring attention during planning:**
- Confirm real asset (photography, 3D models) delivery timeline — drives Phase 4 scope decisions
- Confirm brand typography selection and budget font licensing in Week 1
- Confirm Jardin opening date (June 1, 2026 assumed) for countdown timer target
- Validate whether a custom sending domain is available for email confirmation (affects Formspree
  vs Resend/Postmark decision)
- Determine if ambient audio asset exists or can be produced within the timeline

---

## Sources (Aggregated)

| Source | Confidence | Applies To |
|--------|------------|-----------|
| react-three-fiber v8 documentation (training data) | MEDIUM | Architecture, component patterns |
| Three.js r160+ documentation (training data) | HIGH | Core 3D patterns, disposal, postprocessing |
| @react-three/drei, postprocessing GitHub (training data) | MEDIUM | Helper components, effect pipeline |
| GSAP ScrollTrigger + Lenis integration patterns (training data) | HIGH | Scroll orchestration |
| Zustand documentation (training data) | HIGH | State management pattern |
| iOS Safari WebGL limits — Apple WebKit + community production reports | HIGH (empirical) | iOS pitfalls, texture budget |
| Nobu, Aman, Cipriani, 1 Hotel, Rosewood site analysis (training data) | MEDIUM | Feature landscape, luxury patterns |
| Awwwards / Bruno Simon — 3D site architecture norms | HIGH | Architecture patterns, build order |
| gltf-transform, basisu documentation (training data) | HIGH | Asset compression pipeline |
| SPF/DKIM/email deliverability RFC standards | HIGH | Email form pitfall |
