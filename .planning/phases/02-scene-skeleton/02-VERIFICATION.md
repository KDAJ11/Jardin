---
phase: 02-scene-skeleton
verified: 2026-03-02T16:30:00Z
status: human_needed
score: 11/12 must-haves verified
re_verification: false
human_verification:
  - test: "Scroll camera movement — desktop"
    expected: "Camera visibly travels along the gold tube path from Z+18 (hero) to Z-18 (rooftop) as user scrolls top to bottom; returns with smooth lerp lag on scroll-up; no snapping"
    why_human: "r3f useFrame camera mutation cannot be verified without running the browser; programmatic checks confirm the code is wired but not that it produces visible movement at runtime"
  - test: "Lighting color transitions — desktop"
    expected: "Scrolling through section zones produces unambiguous light color shifts: near-black (hero) → sage green (restaurant) → ivory-warm (spa) → gold accent (events) → stone grey (rooftop)"
    why_human: "Color interpolation in useFrame refs verified in code; actual visual distinguishability requires human observation"
  - test: "Mobile CSS scene — static tier"
    expected: "Force tier === 'static' (or use DevTools touch emulation); 5 panels scroll through (JARDIN → The Garden Table → Still → Gather in Style → Above the City); gold glow orb shifts position diagonally as scroll advances; Events panel shows thin gold top border; breathing animation visible"
    why_human: "CSS custom property parallax (--mobile-scroll driving calc() transform on ::after) cannot be verified visually without a browser; code is wired correctly but UX quality requires human judgment"
  - test: "Memory guard — no geometry growth"
    expected: "DevTools console shows [useMemoryGuard] geometries: N | textures: 0 every 3 seconds; geometry count remains STABLE (no growth) across repeated top-to-bottom scroll passes; no LEAK DETECTED warning appears"
    why_human: "Memory stability across scroll passes is a runtime behavior; the monitoring hook is correctly wired but the absence of leaks must be confirmed by watching the console during live scroll testing"
---

# Phase 2: Scene Skeleton Verification Report

**Phase Goal:** The scroll-driven 3D architecture is structurally correct — the camera moves through a scene as the user scrolls, HTML content overlays it cleanly, and the mobile CSS scene is confirmed working before 3D art direction begins.

**Verified:** 2026-03-02T16:30:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1 | Scrolling visibly moves camera through 3D space along a curved path | ? HUMAN NEEDED | CameraRig.tsx wired: CURVE.getPoint(lerpedT) → camera.position in useFrame; key link to scrollProgress confirmed; visual confirmation required |
| 2 | Camera movement is smooth (lerped) — no snapping | ? HUMAN NEEDED | LERP_FACTOR = 0.05 in CameraRig.tsx line 25; currentT.current += (progress - currentT.current) * LERP_FACTOR each frame; runtime smoothness requires human |
| 3 | Scroll progress 0.0 places camera at Z≈+18; 1.0 places at Z≈-18 | ✓ VERIFIED | CONTROL_POINTS[0] = Vector3(0, 2, 18); CONTROL_POINTS[4] = Vector3(0, 1, -18); curve clamped to [0,1] |
| 4 | Camera faces forward along path via lookAt | ✓ VERIFIED | lookAheadT = Math.min(t + 0.01, 0.99); CURVE.getPoint(lookAheadT, lookAtTarget.current); camera.lookAt(lookAtTarget.current) — SceneRoot.tsx line 48-49 |
| 5 | 3D scene has 5 named section volumes positioned along the spline | ✓ VERIFIED | SECTION_CONFIGS (5 entries, z: 15/6/-3/-10/-16) in SceneSection.tsx; SceneSections renders wireframe boxes at each z position; mounted in SceneRoot.tsx line 95 |
| 6 | Each section has distinct ambient + directional light color identity | ✓ VERIFIED | SceneLighting.tsx: useMemo Color pre-allocation; useFrame lerps toward active section's lightColor/accentColor via SECTION_CONFIGS |
| 7 | Lighting shifts to section palette as camera scrolls into each Z range | ? HUMAN NEEDED | Code path verified: getState().scrollProgress → find active section → lerp Color refs; visual distinguishability requires human |
| 8 | Mobile (static tier) parallax movement on scroll | ? HUMAN NEEDED | --mobile-scroll written in passive scroll handler; CSS calc() uses it in .mobile-scene__bg::after transform; browser rendering required |
| 9 | Mobile background gradient shifts as scroll advances | ? HUMAN NEEDED | mobile-bg-breathe keyframe confirmed in globals.css; glow orb drift wired via --mobile-scroll calc; runtime behavior requires human |
| 10 | Mobile scene looks intentional — not a broken fallback | ? HUMAN NEEDED | 5 section panels with luxury copy, Cormorant Garamond typography, brand color tokens; intentionality is a qualitative judgment |
| 11 | renderer.info.memory.geometries stays stable across scroll passes | ? HUMAN NEEDED | useMemoryGuard wired in SceneRoot; import.meta.env.DEV guard present; lastGeometries sentinel initialized at -1; stability is a runtime test |
| 12 | All geometry has documented disposal path | ✓ VERIFIED | DebugPath: useEffect cleanup calls tubeGeometry.dispose(); SceneSections: boxGeometry via JSX (r3f auto-disposes); documented in code comments |

**Score:** 6/12 truths fully verified programmatically; 6/12 require human confirmation (all automated checks passed — code is correctly wired)

---

## Required Artifacts

### Plan 02-01 Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/canvas/CameraRig.tsx` | CatmullRomCurve3 path + scroll-driven camera lerp | ⚠ BELOW MIN_LINES | 53 lines (plan specifies min_lines: 60); implementation is complete and substantive — shortfall is compact clean code, not missing logic |
| `src/components/canvas/SceneRoot.tsx` | CameraRig mounted inside Canvas | ✓ VERIFIED | Line 93: `<CameraRig />`; imports from `./CameraRig`; contains "CameraRig" as required |

### Plan 02-02 Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/canvas/SceneSection.tsx` | Section placeholder mesh + per-section bounding volume | ✓ VERIFIED | 94 lines (> min_lines: 50); exports SectionConfig interface, SECTION_CONFIGS (5 entries), SceneSections component |
| `src/components/canvas/SceneLighting.tsx` | Scroll-aware lighting interpolating between section light states | ✓ VERIFIED | 88 lines (> min_lines: 60); exports SceneLighting; useMemo Colors; useFrame lerp; all wired |
| `src/components/canvas/SceneRoot.tsx` | SceneSection x4 + SceneLighting mounted inside Canvas | ✓ VERIFIED | Lines 94-95: `<SceneLighting />` and `<SceneSections />`; contains "SceneLighting" as required |

### Plan 02-03 Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/html/MobileCssScene.tsx` | Scroll-aware mobile CSS scene with parallax text and gradient shifts | ✓ VERIFIED | 80 lines (= min_lines: 80); exports MobileCssScene; passive scroll listener; --mobile-scroll property; 5 section panels |
| `src/styles/globals.css` | CSS keyframes and custom property animations for MobileCssScene | ✓ VERIFIED | Contains .mobile-scene, mobile-bg-breathe keyframe, .mobile-scene__bg::after with calc(--mobile-scroll) transform |

### Plan 02-04 Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/hooks/useMemoryGuard.ts` | Dev-only hook that logs renderer.info.memory to console on interval | ✓ VERIFIED | 46 lines (> min_lines: 30); exports useMemoryGuard; useThree().gl.info.memory; import.meta.env.DEV guard |
| `src/components/canvas/SceneRoot.tsx` | useMemoryGuard wired inside Canvas; DebugPath has explicit useEffect disposal | ✓ VERIFIED | Line 6: import useMemoryGuard; line 57-60: MemoryGuard component; line 105: `<MemoryGuard />`; line 44-46: DebugPath useEffect dispose |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `src/store/scroll.ts` | `src/components/canvas/CameraRig.tsx` | `useScrollStore.getState().scrollProgress` in useFrame | ✓ WIRED | CameraRig.tsx line 33: `const progress = useScrollStore.getState().scrollProgress` |
| `src/components/canvas/CameraRig.tsx` | `camera.position` | `CatmullRomCurve3.getPoint(lerpedT)` | ✓ WIRED | Lines 42-43: `const point = CURVE.getPoint(t); camera.position.copy(point)` |
| `src/store/scroll.ts` | `src/components/canvas/SceneLighting.tsx` | `useScrollStore.getState().scrollProgress` in useFrame | ✓ WIRED | SceneLighting.tsx line 37: `const progress = useScrollStore.getState().scrollProgress` |
| `src/components/canvas/SceneSection.tsx` | SECTION_CONFIGS | Exported array with z positions matching CameraRig control points | ✓ WIRED | SceneSection.tsx line 28: `export const SECTION_CONFIGS`; SceneLighting.tsx line 19: `import { SECTION_CONFIGS } from './SceneSection'` |
| `src/App.tsx` | `src/components/html/MobileCssScene.tsx` | Replaces CssFallback in static tier branch | ✓ WIRED | App.tsx line 9: import; line 45: `<MobileCssScene />` inside `if (tier === 'static')` block |
| `src/components/html/MobileCssScene.tsx` | `window.scrollY` | Scroll event listener writing to CSS custom property | ✓ WIRED | MobileCssScene.tsx line 23: `window.scrollY / total`; line 25: `setProperty('--mobile-scroll', ...)` |
| `src/hooks/useMemoryGuard.ts` | `renderer.info.memory` | `useThree().gl.info.memory` in useFrame interval | ✓ WIRED | useMemoryGuard.ts line 22: `const { gl } = useThree()`; line 33: `const { geometries, textures } = gl.info.memory` |
| `src/components/canvas/SceneRoot.tsx` | `TubeGeometry.dispose()` | useEffect cleanup in DebugPath | ✓ WIRED | SceneRoot.tsx line 44-46: `useEffect(() => { return () => { tubeGeometry.dispose() } }, [tubeGeometry])` |

---

## Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| HERO-01 | 02-01, 02-02, 02-04 | User experiences interactive 3D environment where camera drifts through a continuous Three.js scene as they scroll | ✓ SATISFIED (code) / ? HUMAN (runtime) | CameraRig + CatmullRomCurve3 + scroll-driven lerp all wired; SceneSections + SceneLighting providing visual scene; runtime confirmation requires human |
| HERO-04 | 02-03 | User on mobile sees animated CSS gradient + typography scene that maintains the luxury feel without WebGL | ✓ SATISFIED (code) / ? HUMAN (quality) | MobileCssScene replacing CssFallback in static tier; --mobile-scroll parallax wired; luxury qualitative assessment requires human |

**REQUIREMENTS.md status for Phase 2:** Both HERO-01 and HERO-04 are marked `[x]` (checked/complete) in REQUIREMENTS.md traceability table.

**Orphaned requirements check:** No additional Phase 2 requirements found in REQUIREMENTS.md beyond HERO-01 and HERO-04. All Phase 2 requirements are claimed by plans.

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/components/canvas/SceneRoot.tsx` | 29 | `// TODO Phase 3: remove DebugPath, axesHelper, gridHelper` | ℹ Info | Intentional dev scaffolding; explicitly scoped to Phase 3 removal; not a blocker |
| `src/components/canvas/CameraRig.tsx` | — | File is 53 lines vs. plan min_lines: 60 | ⚠ Warning | Code is complete and substantive; shortfall is compact implementation, not missing logic; no functional impact |
| `src/components/canvas/SceneSection.tsx` | — | Plan 02-02 declares `exports: ["SceneSection", "SECTION_CONFIGS"]` but actual export is `SceneSections` (plural) | ⚠ Warning | Naming inconsistency between plan frontmatter and code; SceneRoot correctly uses `SceneSections`; zero functional impact |

No stubs, empty return bodies, placeholder comments, or unwired handlers found in any Phase 2 files.

---

## Human Verification Required

### 1. Scroll-Driven Camera Movement

**Test:** Run `npm run dev`, open localhost:5173 in a desktop browser. Scroll slowly from top to bottom.
**Expected:** Camera visibly travels along the gold wireframe tube path from near (Z≈+18) to far (Z≈-18). The tube geometry appears to move past the viewport. The red/green/blue axes helper recedes into the distance as you scroll. Scrolling back to top returns the camera smoothly with a slight lag (LERP_FACTOR 0.05) rather than snapping.
**Why human:** r3f useFrame camera mutations are imperceptible to static code analysis. The coupling code is verified wired but runtime visual movement requires observation.

### 2. Section Lighting Transitions

**Test:** While scrolling on desktop, observe the overall scene color temperature.
**Expected:** Distinct color identity shifts as camera passes through each section zone: dark near-black at hero, sage green at restaurant, warm ivory fill at spa, gold accent at events, stone grey at rooftop. Transitions are smooth (lerped at 0.04), not hard cuts.
**Why human:** Light color interpolation via useRef mutations in useFrame is opaque to grep. Code path is correct; perceptible visual difference requires observation.

### 3. Mobile CSS Scene (Static Tier)

**Test:** In Chrome DevTools, open Device toolbar (Ctrl+Shift+M), select iPhone 12 preset and hard-reload. Alternatively, temporarily add `useExperienceStore.getState().setTier('static')` in main.tsx. Scroll through all 5 panels.
**Expected:** (a) First panel shows "Victoria Island · Lagos" label and "JARDIN" heading. (b) Gold glow orb shifts diagonally as you scroll — visibly drifts between top-left and bottom-right across the scroll range. (c) Events panel has a thin gold top border. (d) Background breathes with subtle brightness pulse. (e) 5 distinct panels feel intentional and luxury-caliber — not a broken fallback.
**Why human:** CSS custom property parallax and animation quality cannot be assessed programmatically. The wiring is confirmed; the visual experience requires human judgment.

### 4. Memory Guard — Stable Geometry Count

**Test:** On desktop with DevTools Console open, scroll aggressively from top to bottom and back 3-4 complete passes. Wait for at least two 3-second intervals.
**Expected:** Console shows `[useMemoryGuard] geometries: N | textures: 0` entries every ~3 seconds. The geometry count N is identical across all log entries — it does not increase after scroll passes. No `[useMemoryGuard] LEAK DETECTED` warning appears.
**Why human:** Memory stability under repeated scroll is a runtime behavior. The hook is correctly wired but actual leak absence must be observed during live testing.

---

## Gaps Summary

No functional gaps found. All 8 key links are wired. All required artifacts exist with substantive implementation. All requirements are satisfied at the code level.

Two minor warnings noted (below min_lines for CameraRig.tsx at 53 vs 60, and SceneSections name vs. SceneSection in plan frontmatter) — neither affects runtime behavior or goal achievement.

Four items are flagged for human verification because they describe visual, qualitative, or runtime behaviors that grep-level analysis cannot confirm. The automated checks provide high confidence the code is correct; the human tests confirm the experience is actually working as intended in a live browser.

**The phase goal — "scroll-driven 3D architecture is structurally correct, camera moves through scene as user scrolls, HTML overlays cleanly, mobile CSS scene confirmed working" — is structurally achieved in code. Human browser testing is the final gate before marking Phase 2 complete.**

---

_Verified: 2026-03-02T16:30:00Z_
_Verifier: Claude (gsd-verifier)_
