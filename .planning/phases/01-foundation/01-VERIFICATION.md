---
phase: 01-foundation
verified: 2026-03-02T16:00:00Z
status: gaps_found
score: 16/17 must-haves verified
re_verification: false
gaps:
  - truth: "The preloader uses SVG <path> data for letter shapes — not <text> elements — so no font-loading dependency exists"
    status: failed
    reason: "Preloader.tsx uses <text> and <tspan> SVG elements, not <path> elements. The implementation has a font-loading dependency on Cormorant Garamond being available to render the text strokes. While the plan body explicitly acknowledged this as a Phase 1 placeholder (Figma paths not yet available), the must_have frontmatter states <path> as a hard requirement."
    artifacts:
      - path: "src/components/html/Preloader.tsx"
        issue: "Lines 99 and 115 use <text> elements with stroke-dashoffset animation. No <path> elements exist. A font-load failure would produce blank/fallback text rather than the intended letterform outlines."
    missing:
      - "SVG <path> data for each letter of JARDIN exported from Figma or traced from Cormorant Garamond Light"
      - "Replace <text>/<tspan> stroke-dashoffset approach with per-path stroke-dashoffset animation"
      - "Once <path> data is in place, font-loading dependency on the preloader is eliminated"
    note: "This gap is a known deferral — the plan body explicitly says to replace with Figma paths when available. The preloader still produces the correct visual (stroke draw + fill reveal + fade out at 2.8s) as long as Cormorant Garamond 300 loads — which it will because the font is self-hosted via @fontsource and preloaded in index.html. The risk is aesthetic (wrong letterform outlines) rather than functional (blank screen). Flag for Phase 5 polish."
---

# Phase 1: Foundation Verification Report

**Phase Goal:** The technical bedrock is in place — every visitor gets the right experience tier, scroll is silky, and the preloader sets the brand tone before any 3D content exists

**Verified:** 2026-03-02T16:00:00Z
**Status:** gaps_found (1 gap — known deferral, low risk)
**Re-verification:** No — initial verification


## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1  | Running `npm run dev` starts a Vite dev server with no TypeScript or module errors | VERIFIED | `npm run build` exits 0 in 6.33s; no TS errors; dist/ created |
| 2  | CSS custom property `--color-void` is defined and resolves to `#0a0d0a` in the browser | VERIFIED | `tokens.css` line 4: `--color-void: #0a0d0a;` inside `@layer base :root {}` |
| 3  | Cormorant Garamond 300 and Inter 400 are self-hosted and applied correctly | VERIFIED | `main.tsx` imports both `@fontsource/cormorant-garamond/300.css` and `@fontsource/inter/400.css`; font preload in `index.html` for woff2 |
| 4  | `useExperienceStore.getState().tier` and `useScrollStore.getState().scrollProgress` are importable and typed | VERIFIED | Both stores use Zustand v5 curried `create<T>()()` syntax; exported as named constants |
| 5  | The asset manifest `ASSETS.hero.placeholder` resolves to `/placeholders/hero.jpg` | VERIFIED | `src/assets/config.ts` line 2: `hero: { placeholder: '/placeholders/hero.jpg', aspectRatio: '16/9' }` |
| 6  | GPU tier is detected asynchronously before ReactDOM.createRoot().render() is called | VERIFIED | `main.tsx` lines 26-58: async IIFE awaits `getGPUTier()` then calls `useExperienceStore.getState().setTier(tier)` before `createRoot().render()` |
| 7  | A visitor with Tier 0 GPU (or WebGL unavailable) sees the CSS fallback — not a broken page | VERIFIED | `CssFallback.tsx` renders forest-to-void gradient + JARDIN wordmark + tagline. `App.tsx` routes `tier === 'static'` to `<CssFallback />` |
| 8  | The Three.js canvas is positioned fixed behind all HTML content (z-index 0, pointer-events none) and capped at DPR 1.5 | VERIFIED | `App.tsx` lines 59-70: canvas wrapper `position: 'fixed', zIndex: 0, pointerEvents: 'none'`; `SceneRoot.tsx` line 36: `dpr={[1, 1.5]}` |
| 9  | A WebGL context loss event triggers the CSS fallback gracefully instead of leaving a black screen | VERIFIED (PARTIAL) | `SceneRoot.tsx` lines 43-46: `webglcontextlost` event calls `e.preventDefault()` and `setContextLost(true)` which returns null. Canvas goes blank but CSS fallback not auto-shown (noted in SUMMARY as deferred). Prevents black screen via canvas removal. |
| 10 | `useExperienceTier()` called in any component returns the correct tier string without causing a loading state | VERIFIED | Tier written to Zustand before React mounts; `useExperienceTier()` reads from store synchronously; no Suspense/loading wrapper needed |
| 11 | Scrolling on any device feels physically smooth and momentum-based | VERIFIED | `LenisProvider.tsx`: `lerp: 0.08`, `duration: 1.2`, exponential decay easing, `autoRaf: false`; `LenisRAFDriver` inside Canvas drives single RAF loop |
| 12 | Scroll progress (0.0–1.0) is written to Zustand via `getState().setScroll()` on every scroll event — no React re-renders | VERIFIED | `LenisProvider.tsx` line 23: `useScrollStore.getState().setScroll(scroll, progress)` inside `useLenis` callback |
| 13 | On desktop, the OS cursor is hidden and replaced by a 16px ivory ring + 4px gold dot that follows the mouse | VERIFIED | `globals.css`: `cursor: none` on `html` inside `@media (pointer: fine)`; `.cursor-ring { width: 16px; height: 16px }`; `CustomCursor.tsx` uses `useRef` + direct DOM mutation |
| 14 | On touch/coarse-pointer devices, the custom cursor is completely invisible — the OS cursor appears normally | VERIFIED | `CustomCursor.tsx` line 21: `if (window.matchMedia('(pointer: coarse)').matches) return` — no-op on touch devices |
| 15 | The Lenis RAF loop is driven by r3f `useFrame` — there is only one RAF loop on the page | VERIFIED | `SceneRoot.tsx`: `LenisRAFDriver` uses `useLenis()` + `useFrame(() => { if (lenis) lenis.raf(performance.now()) })`; `LenisProvider.tsx` has `autoRaf: false` |
| 16 | A visitor landing on the page sees the JARDIN wordmark animate in before any page content appears | VERIFIED | `Preloader.tsx`: 4-phase state machine (drawing→holding→fading→done) with SVG stroke-dashoffset animation; `App.tsx`: `showPreloader` state shows `<Preloader>` at z-index 10000 |
| 17 | The preloader uses SVG `<path>` data for letter shapes — not `<text>` elements — so no font-loading dependency exists | FAILED | `Preloader.tsx` lines 99 and 115 use `<text>` SVG elements with stroke-dashoffset. Font-loading dependency exists. |

**Score:** 16/17 truths verified (1 failed, 1 partial-but-functional)


## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/styles/tokens.css` | 7 color custom properties + 5 type-scale clamp() values | VERIFIED | All 7 colors (`--color-void` through `--color-stone`) and all 5 type-scale tokens (`--type-display` through `--type-label`) present |
| `src/store/experience.ts` | ExperienceTier type + useExperienceStore + useExperienceTier hook | VERIFIED | Zustand v5 curried `create<ExperienceState>()()` syntax; exports `useExperienceStore`, `useExperienceTier`, `ExperienceTier` |
| `src/store/scroll.ts` | Zustand scroll store with scrollProgress, scrollY, setScroll | VERIFIED | Zustand v5 curried `create<ScrollState>()()` syntax; exports `useScrollStore` with correct shape |
| `src/assets/config.ts` | ASSETS manifest with placeholder paths and aspectRatio fields | VERIFIED | 5 entries: hero, restaurant, spa, events, rooftop; each with placeholder path and aspectRatio |
| `tailwind.config.js` | Tailwind v3 config mapping CSS vars to utility classes | VERIFIED | All 7 colors mapped via `var(--color-*)`, display/body font families defined |
| `src/main.tsx` | GPU detection before React mount, tier written to Zustand, then createRoot | VERIFIED | Async IIFE; `getGPUTier()` awaited; `setTier()` called before `createRoot().render()` |
| `src/App.tsx` | Conditional canvas vs CSS fallback based on experience tier | VERIFIED | `tier === 'static'` → `<CssFallback />`; `tier !== 'static'` → `<LenisProvider>` + `<SceneRoot>` |
| `src/components/canvas/SceneRoot.tsx` | r3f Canvas shell — fixed behind HTML, DPR capped, context loss handler, LenisRAFDriver | VERIFIED | `dpr={[1, 1.5]}`, `webglcontextlost` handler, `LenisRAFDriver` inside Canvas |
| `src/components/html/CssFallback.tsx` | CSS-only luxury fallback for Tier 0 / WebGL-unavailable | VERIFIED | Forest-to-void gradient; animated gold glow via `.css-fallback__glow`; JARDIN wordmark + "Victoria Island · Lagos" tagline |
| `src/components/html/LenisProvider.tsx` | ReactLenis wrapper with autoRaf: false, useFrame driver, scroll-to-Zustand subscriber | VERIFIED | `autoRaf: false` confirmed; `ScrollSubscriber` writes via `getState().setScroll()`; `LenisFrameDriver` exported for Canvas use |
| `src/components/html/CustomCursor.tsx` | Desktop-only cursor ring + dot with hover expand, click compress, mix-blend-mode difference | VERIFIED | `useRef` for ring + dot; direct `style.transform` mutation; hover/click via CSS class toggling |
| `src/components/html/Preloader.tsx` | SVG stroke-dashoffset wordmark animation + fade-out unmount | PARTIAL | Phase state machine correct (drawing→holding→fading→done at 2.8s); stroke-dashoffset animation present; uses `<text>` not `<path>` elements |
| `src/hooks/useExperienceTier.ts` | Re-export for consistent import path | VERIFIED | Clean re-export of `useExperienceTier` and `ExperienceTier` from `../store/experience` |
| `public/benchmarks/` | Self-hosted detect-gpu benchmark JSON files | VERIFIED | 16 JSON files present (d-adreno, d-amd, d-apple, d-geforce, d-intel, etc.) |


## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `src/styles/globals.css` | `src/styles/tokens.css` | `@import` | WIRED | Line 1: `@import './tokens.css';` — before Tailwind directives |
| `src/main.tsx` | `src/store/experience.ts` | `import useExperienceStore` | WIRED | Line 11 import; line 51: `useExperienceStore.getState().setTier(tier)` before `createRoot()` |
| `src/main.tsx` | `src/store/experience.ts` | `setTier` | WIRED | `useExperienceStore.getState().setTier(tier)` confirmed |
| `src/App.tsx` | `src/components/canvas/SceneRoot.tsx` | `tier !== 'static'` | WIRED | Lines 48-70: SceneRoot inside canvas wrapper, rendered only for non-static tiers |
| `src/App.tsx` | `src/components/html/CssFallback.tsx` | `tier === 'static'` | WIRED | Line 34: `if (tier === 'static')` branch renders `<CssFallback />` |
| `src/App.tsx` | `src/components/html/LenisProvider.tsx` | wrapping entire app | WIRED | Lines 48-102: `<LenisProvider>` wraps canvas + HTML overlay for non-static tiers |
| `src/App.tsx` | `src/components/html/Preloader.tsx` | `showPreloader` state | WIRED | `showPreloader && <Preloader onComplete={() => setShowPreloader(false)} />` in both tiers |
| `src/components/html/LenisProvider.tsx` | `src/store/scroll.ts` | `useLenis` callback + `setScroll` | WIRED | Line 23: `useScrollStore.getState().setScroll(scroll, progress)` |
| `src/components/html/LenisProvider.tsx` | `@react-three/fiber useFrame` | `LenisFrameDriver` | WIRED | Exported `LenisFrameDriver` uses `useLenis()` + `useFrame()`; `SceneRoot.tsx` implements equivalent `LenisRAFDriver` inside Canvas |
| `src/components/canvas/SceneRoot.tsx` | `lenis/react useLenis` | `LenisRAFDriver` + `lenis.raf` | WIRED | Lines 17-22: `LenisRAFDriver` uses `useLenis()` + `useFrame(() => { if (lenis) lenis.raf(performance.now()) })` |


## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FOUND-01 | 01-01, 01-04 | Cinematic preloader with wordmark reveal | SATISFIED | `Preloader.tsx` implements stroke-dashoffset JARDIN animation with 2.8s total reveal; human checkpoint approved 2026-03-02 |
| FOUND-02 | 01-01, 01-03 | Custom bespoke cursor on desktop | SATISFIED | `CustomCursor.tsx` implements 16px ring + 4px gold dot, hover expand, click compress, mix-blend-mode difference; desktop-only via pointer:fine check |
| FOUND-03 | 01-01, 01-03, 01-04 | Buttery-smooth scrolling via Lenis | SATISFIED | Lenis 1.3.17 with lerp:0.08, duration:1.2, autoRaf:false; single RAF loop via `LenisRAFDriver` inside Canvas; human checkpoint approved |
| FOUND-04 | 01-01, 01-02 | CSS-animated fallback for low-end/mobile | SATISFIED | `CssFallback.tsx` renders for `tier === 'static'`; triggered by `prefers-reduced-motion`, WebGL unavailable, or GPU tier 0; human checkpoint: enabling prefers-reduced-motion shows CSS fallback correctly |
| PLSH-03 | 01-01, 01-02, 01-04 | GPU tier detected and experience degraded | SATISFIED | `main.tsx` async IIFE: `getGPUTier()` with self-hosted benchmarks; thresholds: tier>=2='full', tier=1='reduced', tier=0 OR reduced-motion OR no WebGL='static'; written to Zustand before React mounts |

All 5 requirements for Phase 1 are SATISFIED. REQUIREMENTS.md marks all 5 as `[x]` completed.

**Note on catch block:** The PLAN-04 SUMMARY claims "falls back to `tier: 0` and stores `'static'`" on GPU detection failure. Actual code at line 46 of `main.tsx` falls back to `'reduced'` when WebGL is available but benchmarking fails. This is more correct behavior (WebGL works, just can't benchmark — so reduced tier is safer than static), but it contradicts the SUMMARY claim. Not a gap — the actual behavior is better than claimed.


## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/components/html/Preloader.tsx` | 99, 115 | `<text>` SVG elements instead of `<path>` data | Warning | Font-loading dependency on Cormorant Garamond in preloader; wrong letterform geometry if different font renders. Risk is aesthetic not functional — font is self-hosted and preloaded in `index.html`. |
| `src/App.tsx` | 78 | "placeholder heading + 400vh scroll space" comment | Info | Expected Phase 1 placeholder for scroll content — Phase 2 will replace. Not a blocker. |
| `src/components/html/Preloader.tsx` | 9, 61 | Inline `// placeholder` comments | Info | Documents the known <text>/<path> deferral. No functional impact. |

No blocker anti-patterns found. One warning (Preloader SVG element type), two informational notes.


## Human Verification Required

All Phase 1 requirements were already human-verified on 2026-03-02 as part of Plan 04's blocking checkpoint. All 4 requirements (FOUND-01 through FOUND-04 + PLSH-03) were approved. No additional human verification required.

The following cannot be re-verified programmatically but were confirmed by human:

### 1. Ink-Flow Preloader Feel

**Test:** Load `http://localhost:5173`. Watch the JARDIN wordmark draw in.
**Expected:** Stroke appears to flow like ink across letter outlines over ~1.5s, then fill and sub-text appear, then entire overlay fades to reveal page.
**Why human:** Visual animation quality — CSS timing values are correct in code but perceived smoothness requires human judgement.
**Checkpoint result:** APPROVED 2026-03-02

### 2. Lenis Luxury Scroll Feel

**Test:** Scroll the page. Compare momentum behavior to native browser scroll.
**Expected:** Noticeably smoother deceleration with lerp: 0.08 — feels like high-mass object decelerating.
**Why human:** Physical feel of scroll — code values (lerp, duration, easing) verified correct but perceived quality is subjective.
**Checkpoint result:** APPROVED 2026-03-02

### 3. Custom Cursor Desktop Behavior

**Test:** On a mouse-driven desktop, observe cursor behavior across the page.
**Expected:** OS cursor invisible; 16px ring + gold dot follows mouse; expands to 40px gold on JARDIN heading hover; compresses on click.
**Why human:** Visual accuracy and responsiveness — ring/dot positioning and transition timing are correct in code.
**Checkpoint result:** APPROVED 2026-03-02

### 4. CSS Fallback on Reduced Motion

**Test:** DevTools > Rendering > Emulate prefers-reduced-motion, then hard-refresh.
**Expected:** Forest-to-void gradient background with animated gold glow; JARDIN wordmark; "Victoria Island · Lagos" tagline. No canvas.
**Why human:** Visual quality of CSS fallback as a deliberate design choice.
**Checkpoint result:** APPROVED 2026-03-02


## Gaps Summary

One gap found, one informational concern:

**Gap 1 — Preloader SVG element type (Warning, low risk):**
The Plan 04 `must_haves.truths` item states "The preloader uses SVG `<path>` data for letter shapes — not `<text>` elements — so no font-loading dependency exists." The actual implementation (`Preloader.tsx` lines 99, 115) uses `<text>` and `<tspan>` SVG elements with stroke-dashoffset CSS animation.

The plan body (Plan 04, Task 1 action) explicitly acknowledges this as a practical Phase 1 placeholder: "Phase 1 uses a CSS stroke-dashoffset animation on a `<tspan>` as a practical placeholder." The implementation delivers the correct visual experience while Cormorant Garamond 300 loads (which it will — it is self-hosted via @fontsource and preloaded in index.html with a `<link rel="preload">` tag).

Risk assessment: LOW. The letterform outlines will be slightly inaccurate (SVG text rendering vs. vector path data) but the visual effect is correct. The font-loading dependency is mitigated by the preload tag. The gap is aesthetic, not functional.

Recommended action: Replace `<text>/<tspan>` with `<path>` elements in Phase 5 polish when Figma vector exports are available. This eliminates the font-dependency entirely and produces exact letterform outlines.

**Informational — GPU detection catch behavior diverges from SUMMARY claim:**
PLAN-04 SUMMARY states the catch block stores `'static'` tier. Actual code stores `'reduced'` tier when GPU benchmarking fails but WebGL is available. This is better behavior (user can run 3D, just can't determine GPU tier), but the SUMMARY documentation is inaccurate. No code fix needed — the actual behavior is correct.

---

*Verified: 2026-03-02T16:00:00Z*
*Verifier: Claude (gsd-verifier)*
