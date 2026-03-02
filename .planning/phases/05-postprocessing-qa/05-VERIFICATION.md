---
phase: 05-postprocessing-qa
verified: 2026-03-02T00:00:00Z
status: human_needed
score: 11/11 automated must-haves verified
human_verification:
  - test: "Confirm bloom and vignette are visually apparent on full GPU tier"
    expected: "Emissive leaf/particle surfaces radiate a soft glow beyond mesh edges; all four screen edges exhibit a subtle darkening vignette. The visual quality upgrade over Phase 3 baseline is immediately apparent."
    why_human: "Visual effect quality cannot be verified programmatically — requires GPU rendering to observe bloom intensity (threshold 0.85, intensity 0.4) and vignette darkness (0.6)"
  - test: "Toggle GPU tier to 'reduced' via Zustand devtools — confirm PostProcessing disappears without errors"
    expected: "Bloom and vignette effects vanish; no console errors; scene continues rendering normally"
    why_human: "Dynamic tier switching requires a live browser session with Zustand devtools"
  - test: "Simulate WebGL context loss via browser console"
    expected: "Run: canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext() — CssFallback (JARDIN wordmark on dark background) renders within ~100ms; no black screen appears"
    why_human: "WebGL context loss recovery requires a live browser session; cannot be triggered programmatically in a static code scan"
  - test: "Emulate prefers-reduced-motion: reduce in DevTools > Rendering tab and reload"
    expected: "Page loads in static tier (MobileCssScene, no WebGL canvas); all content is present — Restaurant, Spa, Event Centre, Rooftop sections, WaitlistForm, CountdownTimer, FloatingCTA; no CSS animations playing (no glow pulse, no mobile-scene breathing)"
    why_human: "OS accessibility emulation + visual content inventory requires a live browser session"
  - test: "Cross-device performance: DevTools Network > Slow 4G + Performance > 4x CPU throttle, hard reload"
    expected: "Time to interactive under 8 seconds; FPS gauge stays above 50fps during scroll; iPhone 12 Pro device preset loads MobileCssScene with no broken layout"
    why_human: "Performance measurement requires live browser DevTools profiling; cannot be inferred from static analysis"
  - test: "Deployment dry-run: npm run build && npx serve -s dist -l 5174 --base /jardin-lagos/"
    expected: "Open http://localhost:5174/jardin-lagos/ — page loads correctly from the subpath with no 404s for JS chunks, CSS, font files, or benchmark JSON assets"
    why_human: "Requires a local server process and browser navigation; cannot be verified by file inspection alone"
---

# Phase 5: Postprocessing + QA Verification Report

**Phase Goal:** The experience is cinematic and production-ready — bloom and vignette elevate the 3D scene, accessibility requirements are met, the site loads within budget on Lagos 4G, and every critical device class is confirmed working before launch
**Verified:** 2026-03-02
**Status:** human_needed — all automated checks pass; 6 items require owner verification in a live browser session
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths (from ROADMAP.md Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | 3D scene renders with bloom and vignette — visual quality upgrade is immediately apparent | ? HUMAN | PostProcessing.tsx exists with correct parameters; mounted in SceneRoot when tier === 'full'. Visual quality cannot be confirmed without GPU rendering. |
| 2 | A visitor with prefers-reduced-motion: reduce sees a static, non-animated page — all content still present | ? HUMAN | main.tsx routes prefersReduced → 'static' tier (confirmed line 28, 32); useReducedMotion guards in all 3 canvas components; CSS rules confirmed in 5 stylesheet locations. Browser confirmation required. |
| 3 | iPhone 12 and mid-range Android load under 8s on 4G sim, maintain above 50fps during scroll | ? HUMAN | Cannot be verified programmatically — requires DevTools profiling. |
| 4 | WebGL context loss shows CssFallback, not a black screen | ? HUMAN | App.tsx owns contextLost state (line 51); SceneRoot accepts onContextLost prop (line 39); CssFallback is conditionally rendered (lines 94-97). Live browser test required to confirm recovery path. |

All four truths have their full code implementations verified below. The ? HUMAN status reflects that the *observable experience* (what a user sees) cannot be confirmed without a browser session — not that the code is missing or incorrect.

---

## Required Artifacts

### Plan 05-01 Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/canvas/PostProcessing.tsx` | EffectComposer with Bloom + Vignette, pure presentational | VERIFIED | Exists, 37 lines. Exports `PostProcessing`. EffectComposer wraps Bloom (luminanceThreshold=0.85, luminanceSmoothing=0.9, intensity=0.4, mipmapBlur=true) and Vignette (offset=0.5, darkness=0.6, blendFunction=BlendFunction.NORMAL). No internal tier guard — guard is correctly at mount site. |
| `src/components/canvas/SceneRoot.tsx` | SceneRoot with PostProcessing mounted + CssFallback wired via onContextLost | VERIFIED | Exists, 89 lines. Imports PostProcessing (line 11). Defines SceneRootProps interface with onContextLost (line 38-40). Accepts onContextLost prop (line 51). PostProcessing mounted as LAST Canvas child guarded by `tier === 'full'` (line 86). handleContextLost callback calls onContextLost?.() (lines 54-56). No local contextLost state — App.tsx owns it. |

### Plan 05-02 Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/hooks/useReducedMotion.ts` | useReducedMotion() hook returning boolean | VERIFIED | Exists, 30 lines. Exports `useReducedMotion`. Reads matchMedia synchronously in useState initializer (line 19). addEventListener('change') cleanup pattern (lines 22-27). Returns false on SSR (line 18). |
| `src/components/canvas/HeroGeometry.tsx` | HeroGeometry with useFrame guarded by !reducedMotion | VERIFIED | Imports useReducedMotion (line 5). Calls `const reducedMotion = useReducedMotion()` at component level (line 43). `if (reducedMotion) return` is FIRST line inside useFrame callback (line 69). Guard is inside callback, not around the hook call — hooks-rules compliant. |
| `src/components/canvas/HeroParticles.tsx` | HeroParticles with useFrame guarded by !reducedMotion | VERIFIED | Imports useReducedMotion (line 6). Guard in HeroParticlesInner (inner component, line 13 hook call, line 59 guard). `if (reducedMotion) return` is FIRST line inside useFrame callback (line 59). |
| `src/components/canvas/SectionMoments.tsx` | SectionMoments with useFrame guarded in all 4 sub-components | VERIFIED | Imports useReducedMotion (line 25). Guard applied in all 4 sub-components: RestaurantMoment (line 57), SpaMoment (line 99), EventsMoment (line 148), RooftopMoment (line 193). All are first-line early returns inside useFrame callbacks. |

### Plan 05-03 Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `vite.config.ts` | base: '/jardin-lagos/' set, existing fields preserved | VERIFIED | Exists. `base: '/jardin-lagos/'` on line 5 with comment. `plugins: [react()]` and `optimizeDeps: { exclude: [...] }` preserved. |
| `.env.example` | VITE_FORMSPREE_ID documented with comment | VERIFIED | Exists at project root. Documents VITE_FORMSPREE_ID with formspree.io source URL, 8-char ID example, and consequence-if-unset note. |
| `package.json` | gh-pages devDependency (exact pin) + deploy script | VERIFIED | `"gh-pages": "6.3.0"` in devDependencies (line 37) — exact pin, no caret. `"deploy": "npm run build && gh-pages -d dist"` in scripts (line 11). `@react-three/postprocessing` (3.0.4) and `postprocessing` (6.38.3) in dependencies — both exact pins. |

---

## Key Link Verification

### Plan 05-01 Key Links

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `SceneRoot.tsx` | `PostProcessing.tsx` | JSX child inside Canvas when tier === 'full' | WIRED | Line 11: `import { PostProcessing } from './PostProcessing'`. Line 86: `{tier === 'full' && <PostProcessing />}` as last Canvas child. |
| `SceneRoot.tsx` | `CssFallback.tsx` | onContextLost prop propagated to App.tsx | WIRED | SceneRoot calls `onContextLost?.()` on webglcontextlost (lines 54-56). App.tsx imports CssFallback (line 5) and renders it when contextLost is true (line 95). |
| `App.tsx` | `CssFallback.tsx` | contextLost state conditional render | WIRED | `import { CssFallback } from './components/html/CssFallback'` (line 5). `const [contextLost, setContextLost] = useState(false)` (line 51). `{contextLost ? <CssFallback /> : <SceneRoot onContextLost={() => setContextLost(true)} />}` (lines 94-97). |

### Plan 05-02 Key Links

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `main.tsx` | `store/experience.ts` | prefersReduced check sets tier 'static' before React mounts | WIRED | Line 28: `const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches`. Line 32: `if (webglAvailable && !prefersReduced)` — when prefersReduced is true, tier stays 'static'. Line 51: `useExperienceStore.getState().setTier(tier)` before createRoot. |
| `useReducedMotion.ts` | `HeroGeometry.tsx` | import and early return in useFrame callback | WIRED | Line 5: `import { useReducedMotion } from '../../hooks/useReducedMotion'`. Line 43: `const reducedMotion = useReducedMotion()`. Line 69: `if (reducedMotion) return`. |
| `useReducedMotion.ts` | `HeroParticles.tsx` | import and early return in useFrame callback | WIRED | Line 6: import. Line 13: hook call. Line 59: `if (reducedMotion) return`. |
| `useReducedMotion.ts` | `SectionMoments.tsx` | import and early return in all 4 useFrame callbacks | WIRED | Line 25: import. Guards confirmed in RestaurantMoment (57), SpaMoment (99), EventsMoment (148), RooftopMoment (193). |

### Plan 05-03 Key Links

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `vite.config.ts` | `dist/` | base: '/jardin-lagos/' ensures asset URLs are prefixed for GH Pages | WIRED | `base: '/jardin-lagos/'` confirmed in vite.config.ts. dist/index.html contains 3 occurrences of 'jardin-lagos' (verified via grep on built output). dist/benchmarks/ populated with GPU benchmark JSON files. |
| `package.json scripts.deploy` | `dist/` | gh-pages -d dist deploys built output to gh-pages branch | WIRED | `"deploy": "npm run build && gh-pages -d dist"` confirmed in package.json scripts. gh-pages@6.3.0 confirmed in devDependencies. |

---

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|---------|
| PLSH-01 | 05-01, 05-03 | User experiences post-processing effects (bloom, vignette) that elevate the 3D scene to cinematic quality | SATISFIED (code) / ? HUMAN (visual) | PostProcessing.tsx exists with design-spec values. Mounted in SceneRoot when tier === 'full'. Cannot visually confirm without browser. |
| PLSH-02 | 05-02, 05-03 | User with prefers-reduced-motion enabled sees a static, non-animated fallback — all content present and accessible | SATISFIED (code) / ? HUMAN (browser) | main.tsx routes prefersReduced → 'static'; useReducedMotion guards in 3 canvas components; CSS rules in 5 stylesheet locations. Browser test required for confirmation. |

No orphaned requirements — PLSH-01 and PLSH-02 are both claimed by plans 05-01/05-02/05-03 and fully implemented in code.

Note: PLSH-03 (GPU tier detection) is mapped to Phase 1 in REQUIREMENTS.md and is not a Phase 5 responsibility. It is confirmed already wired in main.tsx (lines 27-48) as a pre-condition for Phase 5.

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/components/html/Preloader.tsx` | 9, 61 | SVG preloader uses `<tspan>` for JARDIN wordmark — comment notes this is a "Phase 1 placeholder" | INFO | Non-blocking. Documented as known post-launch item in 05-03-SUMMARY.md — replace `<text>/<tspan>` with `<path>` when Figma vector assets arrive. Does not affect Phase 5 requirements. |
| `src/assets/config.ts` | 2-6 | Placeholder image paths (/placeholders/*.jpg) | INFO | Non-blocking. Pre-launch hype page uses 3D scene in place of photography. These are intentional placeholder references awaiting client photo delivery. |
| `src/components/canvas/SectionMoments.tsx` | 10-11 | Comment says "NOT mounted in SceneRoot yet — that happens in Plan 05" | INFO | Stale comment — SectionMoments IS mounted in SceneRoot.tsx (line 81 of SceneRoot.tsx). Comment was not cleaned up after mounting. No functional impact. |

No blockers. No stub implementations. All `return null` instances in canvas files are intentional (LenisRAFDriver, MemoryGuard render null as headless components; HeroParticles returns null for non-full tier — this is correct tier gating, not a stub).

---

## Human Verification Required

### 1. Bloom and Vignette Visual Quality (PLSH-01, Success Criterion 1)

**Test:** Run `npm run dev`. Open http://localhost:5173 on a desktop with a capable GPU (tier 2+). Observe the 3D scene.
**Expected:** Emissive leaf/particle surfaces radiate a soft glow beyond their mesh edges. All four screen edges show a subtle darkening vignette (most visible against the dark forest-green background). The visual quality upgrade over a plain Three.js render is immediately apparent.
**Why human:** Bloom and vignette are visual effects produced by GPU post-processing. Their quality, intensity, and aesthetic impact cannot be assessed from source code alone.

### 2. GPU Tier Toggle — PostProcessing Disappears Cleanly (PLSH-01)

**Test:** With Zustand devtools installed, toggle the experience tier from 'full' to 'reduced' in the devtools store panel.
**Expected:** Bloom and vignette effects disappear immediately. No console errors. The 3D scene continues rendering normally without PostProcessing.
**Why human:** Dynamic tier switching requires a live React application with devtools access.

### 3. WebGL Context Loss Recovery (Success Criterion 4)

**Test:** In Chrome DevTools console, run: `const c = document.querySelector('canvas'); c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`
**Expected:** Within approximately 100ms, the WebGL canvas is replaced by CssFallback — the JARDIN wordmark on a dark green gradient background. No black screen. No layout shift (fallback occupies the same fixed container).
**Why human:** WebGL context loss requires a live browser WebGL context and cannot be simulated via static analysis.

### 4. Reduced-Motion Accessibility (PLSH-02, Success Criterion 2)

**Test:** Chrome DevTools > Rendering tab > "Emulate CSS media feature" > select `prefers-reduced-motion: reduce`. Hard reload the page.
**Expected:** Page loads in static tier — MobileCssScene renders instead of the WebGL canvas. All sections visible: Restaurant, Spa, Event Centre, Rooftop copy. WaitlistForm, CountdownTimer, and FloatingCTA all present and functional. No CSS animations playing (no gold glow pulse on CssFallback, no mobile-scene breathing animation).
**Why human:** OS accessibility emulation and visual content inventory require a live browser session.

### 5. Cross-Device Performance (Success Criterion 3)

**Test:** Chrome DevTools > Network tab > Slow 4G throttling. Performance tab > CPU 4x slowdown. Hard reload. Record scroll performance with Performance tab.
**Expected:** Time to interactive under 8 seconds. FPS gauge stays above 50fps during scroll. Separately: DevTools device toolbar > iPhone 12 Pro preset — MobileCssScene loads cleanly, all content visible, no broken layout.
**Why human:** Performance profiling requires live DevTools measurement — cannot be inferred from bundle size alone (Three.js chunk is 1,199 kB pre-gzip per build output, but actual TTI depends on network simulation, parse time, and GPU initialization).

### 6. Deployment Subpath Dry-Run (Success Criterion: dist serves from /jardin-lagos/)

**Test:** Run: `npm run build && npx serve -s dist -l 5174 --base /jardin-lagos/`. Open http://localhost:5174/jardin-lagos/.
**Expected:** Page loads correctly. No 404s for JS chunks, CSS, font files, or benchmark JSON assets. All functionality works identically to the dev server.
**Why human:** Requires a local server process and browser navigation. Static check confirms dist/index.html contains 'jardin-lagos' in asset paths (verified), but end-to-end subpath serving requires a running server.

---

## Design Spec Conformance

The following plan-specified values were verified exactly in source code:

| Parameter | Specified | Implemented | Match |
|-----------|-----------|-------------|-------|
| Bloom luminanceThreshold | 0.85 | 0.85 (line 25 PostProcessing.tsx) | YES |
| Bloom intensity | 0.4 | 0.4 (line 27) | YES |
| Bloom luminanceSmoothing | 0.9 | 0.9 (line 26) | YES |
| Bloom mipmapBlur | true | true (line 28) | YES |
| Vignette offset | 0.5 | 0.5 (line 31) | YES |
| Vignette darkness | 0.6 | 0.6 (line 32) | YES |
| Vignette blendFunction | NORMAL | BlendFunction.NORMAL (line 33) | YES |
| @react-three/postprocessing version | 2.21.0 (plan) / 3.0.4 (actual) | 3.0.4 — intentional deviation; 2.21.0 does not exist on npm | NOTE |
| postprocessing version | 6.36.4 (plan) / 6.38.3 (actual) | 6.38.3 — intentional deviation; 6.38.3 is current stable | NOTE |
| gh-pages version | 6.3.0 | 6.3.0 (exact, no caret) | YES |
| vite base path | /jardin-lagos/ | /jardin-lagos/ | YES |

Version deviations are documented in 05-01-SUMMARY.md and are correct decisions — the plan-specified versions either did not exist on npm (2.21.0) or were superseded by stable equivalents (6.36.4 → 6.38.3) with identical API surface.

---

## Summary

All 11 automated must-haves across Plans 05-01, 05-02, and 05-03 are verified as existing, substantive, and wired in the codebase:

- **PostProcessing.tsx** — EffectComposer, Bloom, Vignette at design-spec values; pure presentational component
- **SceneRoot.tsx** — PostProcessing mounted as last Canvas child behind tier === 'full' guard; onContextLost callback prop pattern wired to App.tsx
- **App.tsx** — contextLost state owned; CssFallback conditionally rendered in same fixed container
- **useReducedMotion.ts** — matchMedia hook with SSR safety and runtime-change listener
- **HeroGeometry.tsx, HeroParticles.tsx, SectionMoments.tsx** — useReducedMotion imported; `if (reducedMotion) return` as first line inside each useFrame callback; all 4 SectionMoments sub-components guarded
- **main.tsx** — prefersReduced → tier 'static' routing confirmed present and unmodified
- **CSS media queries** — prefers-reduced-motion: reduce rules confirmed in globals.css (2), sections.css (1), floating.css (2), waitlist.css (1)
- **vite.config.ts** — base: '/jardin-lagos/' set; existing config preserved
- **.env.example** — VITE_FORMSPREE_ID documented with source, format, and impact notes
- **package.json** — deploy script + gh-pages@6.3.0 (exact pin); @react-three/postprocessing@3.0.4 + postprocessing@6.38.3 (both exact pins)
- **dist/index.html** — contains '/jardin-lagos/' in asset URLs; dist/benchmarks/ populated

Phase 5 is code-complete. The 6 human verification items are all live-browser confirmations of behavior that the code provably implements — they are a QA gate, not gaps in implementation.

---

_Verified: 2026-03-02_
_Verifier: Claude (gsd-verifier)_
