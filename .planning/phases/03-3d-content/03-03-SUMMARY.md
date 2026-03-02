---
phase: 03-3d-content
plan: "03"
subsystem: canvas/particles
tags: [three.js, particles, animation, performance, gpu-tier]
dependency_graph:
  requires: [03-01, useExperienceTier, useScrollStore]
  provides: [HeroParticles]
  affects: [SceneRoot]
tech_stack:
  added: []
  patterns: [BufferGeometry-disposal, gpu-tier-guard, sin-drift-animation, scroll-opacity-fade]
key_files:
  created:
    - src/components/canvas/HeroParticles.tsx
  modified:
    - src/components/canvas/SceneRoot.tsx
decisions:
  - "500-point count chosen as negligible GPU cost while providing sufficient visual field density"
  - "depthWrite: false prevents particle sorting artifacts against dark background — required for transparency correctness"
  - "Component split into guard (HeroParticles) + inner (HeroParticlesInner) so hooks only run on full-tier hardware"
  - "heroPresence fade threshold set to 0.25 (slightly past hero scrollEnd of 0.20) for smooth tail-off"
  - "sin-drift amplitudes: Y=0.08 units / X=0.04 units — verified imperceptibly slow at period ~42s/79s"
metrics:
  duration_seconds: 126
  completed_date: "2026-03-02"
  tasks_completed: 2
  tasks_total: 2
  files_created: 1
  files_modified: 1
requirements_addressed: [HERO-03]
---

# Phase 3 Plan 03: HeroParticles Ambient Dust System Summary

**One-liner:** 500-point ambient particle field with sin-drift animation, scroll-opacity fade, and GPU tier guard using Three.js BufferGeometry + PointsMaterial.

## What Was Built

HeroParticles is a floating dust-mote particle system for the hero section that adds atmospheric depth without visual noise. It uses Three.js Points with a manually allocated Float32Array position buffer for zero-overhead geometry.

### HeroParticles.tsx

The component is split into two parts:

**HeroParticles (outer guard):** Reads `useExperienceTier()` and returns null immediately for `'reduced'` or `'static'` tiers. Only mounts `HeroParticlesInner` when `tier === 'full'`, ensuring inner hooks are never called on lower-tier hardware.

**HeroParticlesInner (implementation):**
- Allocates 500 * 3 Float32 values in a `useMemo` — X in [-4, 4], Y in [-2.5, 2.5], Z in [13, 18] (spanning hero depth zone)
- `BufferGeometry.setAttribute('position', new Float32BufferAttribute(positions, 3))` — standard r3f/Three.js pattern
- `PointsMaterial`: size 0.035, color `#f2ede4` (warm ivory), opacity 0.32, sizeAttenuation true, depthWrite false
- Both geometry and material have paired `useEffect(() => () => { x.dispose() }, [x])` cleanup
- `useFrame` applies per-particle sin drift: Y amplitude 0.08 units, X amplitude 0.04 units — near-imperceptible movement that reads as "alive" rather than "animated"
- Scroll opacity fade: `heroPresence = max(0, 1 - scrollProgress / 0.25)` — fades to zero as user scrolls past hero

### SceneRoot.tsx Integration

`HeroParticles` is imported and mounted after `<HeroGeometry />` and before `<MemoryGuard />`. The integration was absorbed into the parallel 03-02 SceneRoot commit (aaa7483), which included both imports and mounts cleanly.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | HeroParticles component | 026c0c1 | src/components/canvas/HeroParticles.tsx |
| 2 | Mount in SceneRoot | aaa7483 (via 03-02) | src/components/canvas/SceneRoot.tsx |

## Decisions Made

1. **500 particle count** — generous enough for visible field density, negligible GPU cost (Points geometry is essentially a vertex buffer draw)
2. **depthWrite: false** — required for correct transparency blending against the dark scene background; prevents sorting artifacts
3. **Guard + Inner component split** — hooks (useMemo, useEffect, useFrame) should only execute when needed; the outer guard prevents any hook overhead on non-full tiers
4. **heroPresence threshold 0.25** — slightly past hero scrollEnd (0.20) for a smooth opacity tail-off rather than an abrupt cut
5. **sin-drift frequency/amplitude** — Y: period ~42s amplitude 0.08; X: period ~79s amplitude 0.04 — empirically chosen to be barely perceptible, contributing atmosphere without drawing attention

## Deviations from Plan

**None — plan executed exactly as written.**

Note: SceneRoot Task 2 changes were absorbed into the 03-02 parallel execution commit (aaa7483). Both HeroGeometry and HeroParticles were committed together in that commit. The working tree is clean and HEAD contains all required changes.

## Verification

- `npx tsc --noEmit` — passed with zero errors (Task 1)
- `npm run build` — exits 0 with zero TypeScript errors (pre-existing chunk size warning unrelated to this plan)
- SceneRoot HEAD contains `import { HeroParticles }` and `<HeroParticles />` mount confirmed via `git show aaa7483`
- HeroParticles.tsx: 95 lines, exports `HeroParticles` guard, contains `HeroParticlesInner` implementation
- BufferGeometry and PointsMaterial both have paired disposal useEffects
- GPU tier guard returns null for non-full tiers

## Self-Check: PASSED

| Check | Result |
|-------|--------|
| src/components/canvas/HeroParticles.tsx exists | FOUND |
| src/components/canvas/SceneRoot.tsx exists | FOUND |
| .planning/phases/03-3d-content/03-03-SUMMARY.md exists | FOUND |
| Commit 026c0c1 (HeroParticles component) | FOUND |
| Commit aaa7483 (SceneRoot mount via 03-02) | FOUND |
| HeroParticles mounted in SceneRoot | FOUND |
| Tier guard (tier !== 'full') | FOUND |
| depthWrite: false | FOUND |
| geo.dispose() | FOUND |
| mat.dispose() | FOUND |
| Float32Array | FOUND |
| HeroParticles.tsx line count (min 70) | 95 lines |
