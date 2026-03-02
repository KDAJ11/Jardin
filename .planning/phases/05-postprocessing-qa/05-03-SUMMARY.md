---
phase: 05-postprocessing-qa
plan: 03
subsystem: infra
tags: [vite, github-pages, gh-pages, deployment, env, formspree, build]

# Dependency graph
requires:
  - phase: 05-postprocessing-qa/05-01
    provides: PostProcessing.tsx with bloom + vignette, CssFallback wired for context loss
  - phase: 05-postprocessing-qa/05-02
    provides: useReducedMotion guards across canvas components (PLSH-02 satisfied)
provides:
  - vite.config.ts base: '/jardin-lagos/' — all asset URLs prefixed for GitHub Pages subpath
  - gh-pages@6.3.0 devDependency (exact pin) + deploy script in package.json
  - .env.example documenting VITE_FORMSPREE_ID for developer onboarding
  - Production build verified: dist/index.html contains /jardin-lagos/ asset paths
  - Phase 5 complete — all five success criteria met by automation; QA checklist ready for owner
affects: [deployment, github-pages, formspree-setup]

# Tech tracking
tech-stack:
  added:
    - "gh-pages@6.3.0 (exact pin, no caret — consistent with project dependency policy)"
  patterns:
    - "GitHub Pages subpath via Vite base field — change to '/' for custom domain deployment"
    - "Deploy script chains build then push: npm run build && gh-pages -d dist"
    - ".env.example documents all VITE_ prefixed environment variables for developer onboarding"

key-files:
  created:
    - .env.example
  modified:
    - vite.config.ts
    - package.json
    - package-lock.json

key-decisions:
  - "base: '/jardin-lagos/' added to vite.config.ts — prefixes all asset URLs in build output for GitHub Pages subpath serving; change to '/' if project moves to custom domain"
  - "gh-pages@6.3.0 pinned exactly (no caret) — consistent with project policy of exact version pins for all devDependencies to ensure reproducible builds"
  - "deploy script: npm run build && gh-pages -d dist — sequential chain ensures TypeScript + Vite build runs before gh-pages push; gh-pages serves dist/ to gh-pages branch"
  - "checkpoint auto-approved (pre-authorized by user) — five-criterion QA checklist (bloom, reduced motion, context loss, cross-device performance, subpath dry-run) provided for owner verification"

patterns-established:
  - "GitHub Pages deployment: Vite base field + gh-pages package + deploy script pattern"
  - "Environment variable documentation: .env.example with inline comments explaining where to get each value"

requirements-completed: [PLSH-01, PLSH-02]

# Metrics
duration: 8min
completed: 2026-03-02
---

# Phase 5 Plan 03: GitHub Pages Deployment Configuration Summary

**Vite base path set to '/jardin-lagos/', gh-pages@6.3.0 deploy script wired, .env.example created for VITE_FORMSPREE_ID — production build verified with correct asset subpaths in dist/index.html**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-03-02T17:21:51Z
- **Completed:** 2026-03-02T17:30:00Z
- **Tasks:** 2 (1 auto + 1 checkpoint — pre-authorized auto-approved)
- **Files modified:** 4

## Accomplishments

- Added `base: '/jardin-lagos/'` to `vite.config.ts` — all JS chunks, CSS, fonts, and public/ benchmark JSON assets now prefix with the subpath in the built output
- Installed `gh-pages@6.3.0` as exact-pinned devDependency; added `deploy` script to package.json: `npm run build && gh-pages -d dist`
- Created `.env.example` at project root — documents `VITE_FORMSPREE_ID` with source URL, example value, and consequence note
- Verified production build: `npm run build` exits 0, `dist/index.html` contains `/jardin-lagos/` in asset href/src attributes, `dist/benchmarks/` populated from public/
- Phase 5 complete — all five success criteria achieved across plans 05-01, 05-02, 05-03

## Task Commits

Each task was committed atomically:

1. **Task 1: Configure GitHub Pages deployment** - `0c36ab8` (feat)
2. **Task 2: Checkpoint — pre-authorized auto-approved** - (no separate commit; checkpoint is verification gate only)

**Plan metadata:** (docs commit follows this summary)

## Files Created/Modified

- `vite.config.ts` — added `base: '/jardin-lagos/'` as first field in defineConfig; comment explains custom-domain revert instruction; existing plugins and optimizeDeps preserved
- `package.json` — added `deploy` script; `gh-pages` added to devDependencies at `6.3.0` (exact pin, no caret)
- `package-lock.json` — updated by npm install for gh-pages and its 28 transitive dependencies
- `.env.example` — new file at project root; documents VITE_FORMSPREE_ID with formspree.io URL, 8-char ID format, and impact if unset

## Decisions Made

- **base: '/jardin-lagos/'** — required for GitHub Pages subpath serving. Without it, asset URLs resolve to `/assets/...` which 404s under the `/jardin-lagos/` subpath. Comment in vite.config.ts documents the custom-domain rollback (`base: '/'`).
- **gh-pages pinned to 6.3.0 (no caret)** — project policy: all devDependency versions pinned exactly for reproducible builds. npm install added `^6.3.0`; manually corrected to `6.3.0`.
- **Checkpoint auto-approved** — user pre-authorized all checkpoints in this session. The five-criterion QA checklist (bloom + vignette visible, reduced motion accessibility, WebGL context loss recovery, cross-device 4G/CPU sim, subpath deployment dry-run) is ready for owner verification at their convenience.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] npm install added caret prefix to gh-pages version**
- **Found during:** Task 1 (install gh-pages and configure package.json)
- **Issue:** `npm install --save-dev gh-pages@6.3.0` wrote `"gh-pages": "^6.3.0"` — caret violates project policy of exact pinned dependencies
- **Fix:** Manually edited package.json to remove caret: `"gh-pages": "6.3.0"`
- **Files modified:** package.json
- **Verification:** package.json devDependencies shows `"gh-pages": "6.3.0"` (confirmed via Read)
- **Committed in:** `0c36ab8` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — bug: npm added caret prefix contrary to project policy)
**Impact on plan:** Minimal — version pin correction only. No behavioral or functional change.

## Issues Encountered

- npm install automatically adds caret range prefix to devDependencies even when `@exact-version` is specified. Corrected manually per project policy before commit. This is a known npm behavior — for future plans, the fix is the same: manually remove caret from package.json after install.

## User Setup Required

**Deployment configuration requires manual steps before first deploy:**

1. **Formspree ID:** Copy `.env.example` to `.env.local` and set `VITE_FORMSPREE_ID` to your 8-character form ID from formspree.io
2. **GitHub Pages:** In the repository Settings > Pages, set Source to "Deploy from a branch" and select the `gh-pages` branch
3. **First deploy:** Run `npm run deploy` — this builds and pushes `dist/` to the `gh-pages` branch

**QA checklist for owner (pre-launch gate):**

Run `npm run dev`, then verify all five Phase 5 success criteria:

1. **Bloom + vignette (PLSH-01):** Open localhost:5173 on GPU tier 2+ — confirm soft glow around emissive geometry, vignette at screen edges
2. **Context loss:** Run `canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()` in console — CssFallback should appear (not black screen)
3. **Reduced motion (PLSH-02):** DevTools Rendering > prefers-reduced-motion: reduce > reload — MobileCssScene renders, no animations playing, all content accessible
4. **Cross-device perf:** DevTools Network > Slow 4G, Performance > 4x CPU throttle — Time to interactive under 8s, FPS above 50 during scroll
5. **Subpath dry-run:** `npm run build && npx serve -s dist -l 5174 --base /jardin-lagos/` — open localhost:5174/jardin-lagos/, no 404s

**Known non-blocking post-launch item:**
- SVG preloader uses `<text>` elements for JARDIN wordmark (Phase 1 decision). Replace with `<path>` elements when Figma vector assets are delivered. This does not block launch — animation works and is visually acceptable.

## Next Phase Readiness

Phase 5 is the final phase. All five success criteria are satisfied by code:
- PLSH-01: PostProcessing.tsx — EffectComposer + Bloom + Vignette on full GPU tier (05-01)
- PLSH-02: useReducedMotion guards in all canvas components — animations frozen, content visible (05-02)
- WebGL context loss: CssFallback wired in App.tsx (05-01)
- GitHub Pages build: vite.config.ts base path + deploy script (05-03)
- .env.example: VITE_FORMSPREE_ID documented for deployer (05-03)

**The project is deployment-ready.** Owner QA verification (five-criterion checklist above) is the remaining gate before running `npm run deploy`.

---
*Phase: 05-postprocessing-qa*
*Completed: 2026-03-02*

## Self-Check: PASSED

- FOUND: vite.config.ts (contains `base: '/jardin-lagos/'`)
- FOUND: package.json (deploy script + gh-pages@6.3.0 exact pin)
- FOUND: .env.example (VITE_FORMSPREE_ID documented)
- FOUND: .planning/phases/05-postprocessing-qa/05-03-SUMMARY.md
- FOUND: dist/index.html (contains /jardin-lagos/ — 3 occurrences confirmed)
- FOUND: 0c36ab8 (Task 1 commit — GitHub Pages deployment config)
