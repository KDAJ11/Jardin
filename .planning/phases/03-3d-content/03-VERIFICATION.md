---
phase: 03-3d-content
verified: 2026-03-02T00:00:00Z
status: human_needed
score: 9/9 automated must-haves verified
human_verification:
  - test: "Open browser at scroll position 0 — confirm botanical leaf forms are visually legible as a garden/plant motif without a caption"
    expected: "7 leaf-shaped forms floating in the hero zone with slow bob and Y-axis rotation; the forms read as garden-referencing geometry"
    why_human: "Visual legibility of botanical intent cannot be confirmed by static code inspection"
  - test: "Scroll slowly to the hero zone with dev tools GPU tier showing 'full' — confirm particle dust motes are visible and feel ambient"
    expected: "~500 small warm-cream dots drifting slowly around the botanical forms; they recede as you scroll past 20-25% scroll progress"
    why_human: "Perceptual quality — 'subtle enough to feel ambient rather than decorative' is a human judgement call"
  - test: "Scroll through all four pillar sections (restaurant 20-45%, spa 45-65%, events 65-82%, rooftop 82-100%) and confirm each has a visually distinct 3D moment"
    expected: "Restaurant: stacked sage/amber slabs rotating slowly. Spa: ivory sphere with gossamer torus rings. Events: dark column with rotating gold faceted crown. Rooftop: wide stone deck with angular fins."
    why_human: "Visual distinctiveness across sections and the feeling each evokes (intimate, serene, ceremonial, elevated) requires human judgement"
  - test: "Scroll from top to bottom at moderate pace and check camera motion continuity"
    expected: "No visible position snaps or jerks between sections; motion is smooth and lerp-based with a purposeful lag; LERP_FACTOR 0.08 feels crisper than Phase 2 but still cinematic"
    why_human: "Subjective feel of 'cinematic' vs 'snappy' camera motion cannot be verified programmatically"
  - test: "Open browser dev tools console and scroll 3 full cycles top-to-bottom-to-top; confirm MemoryGuard geometry count is stable"
    expected: "Geometry count reported every 3 seconds by MemoryGuard should not grow across scroll cycles; count stabilises after initial load"
    why_human: "Requires live browser observation of console output"
  - test: "Force GPU tier to 'reduced' (or use a low-end device below the Tier 1 threshold) and confirm HeroParticles renders nothing"
    expected: "No particle dots visible in the hero zone; no error in console; HeroGeometry leaves still present"
    why_human: "Requires hardware or tier override to reproduce the reduced-tier code path"
---

# Phase 3: 3D Content Verification Report

**Phase Goal:** The 3D scene has its full art-directed content — botanical hero geometry, particles, and four distinct pillar section 3D moments — with the camera tuned to arrive at each composition as the user scrolls
**Verified:** 2026-03-02
**Status:** human_needed — all automated checks pass; 6 items require human browser verification
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|---------|
| 1  | No DebugPath, axesHelper, or gridHelper in the scene | VERIFIED | SceneRoot.tsx imports and mounts only: LenisRAFDriver, CameraRig, SceneLighting, SectionMoments, HeroGeometry, HeroParticles, MemoryGuard — no debug helper imports or JSX found in src/ |
| 2  | Camera lerps smoothly through all five section Z positions (15, 6, -3, -10, -16) — no snapping | VERIFIED | CameraRig.tsx: LERP_FACTOR=0.08, CONTROL_POINTS Z values = 18, 6, -3, -10, -16 aligning precisely with SECTION_CONFIGS; lerp applied every frame via useFrame |
| 3  | Hero zone (z=15) contains recognizable botanical leaf forms responding to scroll | VERIFIED | HeroGeometry.tsx: 7 leaf instances using LatheGeometry + 6-point botanical profile; heroPresence scale fade wired to scrollProgress; mounted in SceneRoot |
| 4  | Botanical forms drift / rotate slowly — hero composition is never fully static | VERIFIED | HeroGeometry.tsx useFrame: per-leaf Y rotation (t * 0.05 alternating), vertical bob via sin(t * speed + phase) * 0.06 — both computed every frame |
| 5  | Particle field adds atmospheric depth at hero; fades on scroll; absent on reduced/static GPU tier | VERIFIED | HeroParticles.tsx: 500-point BufferGeometry, PointsMaterial size=0.035 opacity=0.32, heroPresence opacity fade, tier guard returns null for non-'full'; mounted in SceneRoot |
| 6  | Four distinct pillar section 3D compositions at restaurant / spa / events / rooftop Z positions | VERIFIED | SectionMoments.tsx: RestaurantMoment@z=6, SpaMoment@z=-3, EventsMoment@z=-10, RooftopMoment@z=-16 — each with different geometry class, color palette, and animation identity; SectionMoments mounted in SceneRoot |
| 7  | Wireframe box placeholders (SceneSections) removed from the scene | VERIFIED | SceneRoot.tsx: no import of SceneSections, no JSX mount; SceneSection.tsx: SceneSections function export deleted entirely (data exports SECTION_CONFIGS and SectionConfig interface retained for SceneLighting) |
| 8  | Every geometry and material is disposed on component unmount | VERIFIED | All components have paired useEffect cleanup: HeroGeometry (leafGeo + 7 materials), HeroParticles (BufferGeometry + PointsMaterial), SectionMoments (all 4 sub-components cover every geo + mat instance including EdgesGeometry and LineBasicMaterial) |
| 9  | Scroll-awareness wired consistently via getState() pattern (not hook subscription) in all useFrame callbacks | VERIFIED | All five components (CameraRig, HeroGeometry, HeroParticles, SectionMoments x4 sub-components) use useScrollStore.getState().scrollProgress inside useFrame — confirmed via grep |

**Score:** 9/9 truths verified (automated)

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/canvas/CameraRig.tsx` | Tuned LERP_FACTOR=0.08; CONTROL_POINTS aligned to section Z positions | VERIFIED | 54 lines; exports CameraRig; LERP_FACTOR=0.08 (line 25); CONTROL_POINTS Z: 18, 6, -3, -10, -16 (lines 12-16) |
| `src/components/canvas/SceneRoot.tsx` | Clean — no debug helpers; SectionMoments, HeroGeometry, HeroParticles mounted | VERIFIED | 77 lines; exports SceneRoot; Canvas children in order: LenisRAFDriver, CameraRig, SceneLighting, SectionMoments, HeroGeometry, HeroParticles, MemoryGuard |
| `src/components/canvas/HeroGeometry.tsx` | Procedural botanical leaf geometry — 7 leaves, LatheGeometry, scroll-aware, disposed | VERIFIED | 116 lines (min_lines: 80 — passes); exports HeroGeometry; LatheGeometry with 6-point botanical profile; 7 LEAF_CONFIGS; disposal useEffects for geometry and materials array |
| `src/components/canvas/HeroParticles.tsx` | Points-based particle system; 400-600 particles; GPU tier guard; disposed | VERIFIED | 95 lines (min_lines: 70 — passes); exports HeroParticles guard component + HeroParticlesInner; 500-point BufferGeometry; tier check returns null for non-'full'; disposal for geo+mat |
| `src/components/canvas/SectionMoments.tsx` | Four distinct section compositions at section Z positions; disposed | VERIFIED | 218 lines (min_lines: 120 — passes); exports SectionMoments; 4 sub-components each at correct Z (6, -3, -10, -16); comprehensive disposal coverage |
| `src/components/canvas/SceneSection.tsx` | SceneSections function removed; SECTION_CONFIGS and SectionConfig retained | VERIFIED | 76 lines; no SceneSections function export; exports SectionConfig interface and SECTION_CONFIGS array; SceneLighting imports SECTION_CONFIGS from this file without issue |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| CameraRig.tsx | SECTION_CONFIGS Z positions (6, -3, -10, -16, hero approach at 18) | CONTROL_POINTS array | WIRED | CameraRig.tsx lines 11-17: new Vector3(0,2.5,18), new Vector3(-1,2,6), new Vector3(0,3,-3), new Vector3(1,2,-10), new Vector3(0,1.5,-16) |
| SceneRoot.tsx | CameraRig, SceneLighting, SectionMoments, HeroGeometry, HeroParticles | JSX mounts inside Canvas | WIRED | Lines 68-73: all five components mounted in correct order |
| HeroGeometry.tsx | useScrollStore.getState().scrollProgress | useFrame reads scroll via getState() pattern | WIRED | Line 67: `const scrollProgress = useScrollStore.getState().scrollProgress` inside useFrame |
| SceneRoot.tsx | HeroGeometry | JSX mount `<HeroGeometry />` | WIRED | Line 71 confirmed |
| HeroParticles.tsx | useExperienceTier | tier check — returns null for reduced/static | WIRED | Lines 91-94: `const tier = useExperienceTier(); if (tier !== 'full') return null` |
| HeroParticles.tsx | BufferGeometry + Float32Array + setAttribute | manual particle position buffer | WIRED | Lines 23-24: `new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(positions, 3))` |
| SceneRoot.tsx | HeroParticles | JSX mount `<HeroParticles />` | WIRED | Line 72 confirmed |
| SectionMoments.tsx | SECTION_CONFIGS Z positions (z=6, -3, -10, -16) | group position props in sub-components | WIRED | Lines 64, 105, 152, 195: position={[0,0,6]}, position={[0,0,-3]}, position={[0,-0.3,-10]}, position={[0,0,-16]} |
| SectionMoments.tsx | useScrollStore.getState().scrollProgress | useFrame scroll reading in all 4 sub-components | WIRED | Lines 56, 96, 143, 186 — all 4 sub-components confirmed |
| SceneRoot.tsx | SectionMoments | JSX mount `<SectionMoments />` | WIRED | Line 70 confirmed |

---

## Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|---------|
| HERO-02 | 03-02, 03-05 | User sees botanical 3D elements (floating leaves, organic geometry) referencing the Jardin name | SATISFIED (automated) | HeroGeometry.tsx: LatheGeometry leaf profile, LEAF_CONFIGS with 7 leaves at z≈15, mounted in SceneRoot. Visual legibility requires human verification. |
| HERO-03 | 03-03, 03-05 | User sees a subtle particle system (floating dust/light) providing depth and atmosphere | SATISFIED (automated) | HeroParticles.tsx: 500-point BufferGeometry, PointsMaterial opacity=0.32, tier guard, scroll fade. Subjective ambience quality requires human verification. |
| SECT-01 | 03-01, 03-05 | User experiences scroll-driven camera transitions — camera moves through the 3D scene between sections | SATISFIED (automated) | CameraRig.tsx: LERP_FACTOR=0.08, CONTROL_POINTS aligned to all 5 section Z positions, continuous CatmullRomCurve3 spline. Cinematic feel requires human verification. |
| SECT-02 | 03-04, 03-05 | User encounters four dedicated pillar sections — Restaurant, Spa, Event Centre, Rooftop — each with its own distinct visual moment | SATISFIED (automated) | SectionMoments.tsx: 4 sub-components with different geometry classes (BoxGeometry slabs, SphereGeometry+TorusGeometry, BoxGeometry+SphereGeometry+EdgesGeometry, BoxGeometry deck+fins), different color palettes, different animation rates. Visual distinctiveness requires human verification. |

No orphaned requirements found — all four Phase 3 requirement IDs (HERO-02, HERO-03, SECT-01, SECT-02) are claimed across plans 03-01 through 03-05 and backed by existing, wired implementations.

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| SectionMoments.tsx | 10 | Stale comment: "NOT mounted in SceneRoot yet — that happens in Plan 05" | Info | Inaccurate — SectionMoments IS mounted in SceneRoot (Plan 05 completed). Comment is misleading for future readers but does not affect runtime behaviour. |
| SectionMoments.tsx | 207 | Stale comment: "Not yet connected to SceneRoot — that integration...happens in Plan 05" | Info | Same as above — written before Plan 05 executed. No runtime impact. |

No blocker or warning anti-patterns found. The stale comments are informational artifacts from the incremental development wave pattern (SectionMoments was authored in Wave 2 before its Plan 05 wire-up) and do not affect correctness.

---

## Human Verification Required

### 1. Botanical Geometry Visual Legibility (HERO-02)

**Test:** Open `http://localhost:5173` (`npm run dev`) with scroll at the top of the page.
**Expected:** 7 leaf-shaped forms are visible floating in the hero zone, slowly rotating on their Y axes and bobbing vertically. The composition reads as garden/botanical without needing a label — the leaf silhouettes (LatheGeometry half-rotation profile) should be recognisable as plant forms.
**Why human:** Visual legibility of botanical intent — "garden concept is legible without a caption" — is a subjective human judgement that cannot be verified by static code inspection.

### 2. Particle System Ambience Quality (HERO-03)

**Test:** At scroll position 0 (full GPU tier), observe the hero zone for the presence of floating dust motes.
**Expected:** ~500 tiny warm-cream dots are drifting slowly around and through the botanical forms. The particles should feel like ambient atmosphere — depth-adding — not foreground sparkle or decoration. Scroll slowly to ~25% and confirm the particle field fades out.
**Why human:** "Subtle enough to feel ambient rather than decorative" and "adds atmospheric depth" are perceptual criteria that require a human observer.

### 3. Four Distinct Section 3D Moments (SECT-02)

**Test:** Scroll through the page, pausing at each pillar section (restaurant ~20-45%, spa ~45-65%, events ~65-82%, rooftop ~82-100%).
**Expected:**
  - Restaurant: Three stacked horizontal slabs (sage green base, lighter mid, gold top) rotating slowly on Y — feels warm, architectural, layered.
  - Spa: An ivory sphere encircled by three gossamer torus rings at different tilt angles, drifting almost imperceptibly — feels serene and organic.
  - Events: A dark vertical column topped by a faceted gold rotating crown (octahedron-like), with edge wire overlay — feels ceremonial, vertical, luminous.
  - Rooftop: A single wide flat grey stone deck with two slim angled fins, minimal polygon count, very slow rotation — feels open, elevated, restrained.
Each section should look clearly different from the others — a visitor scrolling through should see four visually distinct 3D identities.
**Why human:** Visual distinctiveness and the evoked feeling (intimate / serene / ceremonial / elevated) require human aesthetic judgement.

### 4. Camera Transition Quality (SECT-01)

**Test:** Scroll from top to bottom at a moderate, unhurried pace. Observe camera movement throughout.
**Expected:** The camera glides continuously along the spline path. No visible position snaps, frame jumps, or discontinuities between sections. The lerp-based lag (LERP_FACTOR=0.08) should feel purposeful — the camera has momentum and settles into each section composition rather than arriving instantly.
**Why human:** "Continuous and cinematic" and "no jarring cuts or visible position snaps" are motion-feel criteria that require live observation.

### 5. Memory Stability (MemoryGuard)

**Test:** Open browser dev tools console. Scroll the page 3 full cycles top-to-bottom-to-top at moderate speed. Watch for MemoryGuard log entries (logged every 3 seconds in development).
**Expected:** The geometry count reported by MemoryGuard should stabilise after initial component mount and not grow across scroll cycles. All Phase 3 components dispose their geometry and materials on unmount — if the count is stable, disposal is confirmed working at runtime.
**Why human:** Requires live browser dev tools observation of console output across multiple scroll cycles.

### 6. GPU Tier Guard for HeroParticles

**Test:** Either use a low-end device that falls below the Tier 1 threshold, or temporarily modify `useExperienceTier` to return `'reduced'`, then observe the hero zone.
**Expected:** No particle dots visible in the hero zone. HeroGeometry leaves still present and animating. No console errors. This confirms the `if (tier !== 'full') return null` guard is functioning.
**Why human:** Requires reproducing the reduced-tier code path, which is conditional on hardware detection or manual override.

---

## Summary

Phase 3's goal — full art-directed 3D content with botanical hero geometry, particles, four distinct pillar section moments, and tuned camera transitions — is **structurally complete and correctly wired** in the codebase.

All 9 observable truths were verified against the actual source code:

- SceneRoot.tsx has been cleaned of all Phase 2 debug helpers (DebugPath, axesHelper, gridHelper, SceneSections wireframes)
- CameraRig.tsx uses LERP_FACTOR=0.08 and CONTROL_POINTS precisely aligned to the five SECTION_CONFIGS Z positions
- HeroGeometry.tsx (116 lines) creates 7 procedural botanical leaf forms using a 6-point LatheGeometry profile with per-leaf float animation and scroll-aware scale
- HeroParticles.tsx (95 lines) creates a 500-point BufferGeometry dust field with GPU tier guard (null for non-'full'), per-frame drift, and scroll opacity fade
- SectionMoments.tsx (218 lines) delivers four sub-components with geometrically and chromatically distinct compositions at restaurant (z=6), spa (z=-3), events (z=-10), rooftop (z=-16)
- All key wiring links are confirmed: SceneRoot mounts all components, all components read scroll via the established getState() pattern, all geometries and materials have disposal useEffect pairs

The six human verification items above cover the perceptual and runtime aspects that cannot be confirmed by static analysis: visual legibility of botanical forms, particle ambience quality, section visual distinctiveness, camera motion feel, runtime memory stability, and GPU tier guard behaviour.

---

_Verified: 2026-03-02_
_Verifier: Claude (gsd-verifier)_
