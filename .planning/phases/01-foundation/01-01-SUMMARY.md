---
phase: 01-foundation
plan: 01
subsystem: infra
tags: [vite, react, typescript, tailwind, zustand, three, r3f, fontsource, lenis, detect-gpu]

# Dependency graph
requires: []
provides:
  - Vite 6 + React 19.2.4 + TypeScript 5.7 project scaffold with build pipeline
  - Tailwind v3 configured with 7 brand color CSS var mappings and font-family utilities
  - src/styles/tokens.css with all 7 color tokens and 5 fluid type-scale clamp() values
  - src/styles/globals.css with Tailwind directives, cursor styles, and fallback animation
  - src/store/experience.ts: ExperienceTier type + useExperienceStore + useExperienceTier hook (Zustand v5)
  - src/store/scroll.ts: useScrollStore with scrollProgress, scrollY, isScrolling, setScroll
  - src/hooks/useExperienceTier.ts: re-export for consistent import path
  - src/assets/config.ts: ASSETS manifest with placeholder paths and aspectRatio for 5 sections
  - src/components/canvas/ and src/components/html/ directory structure for Phase 2+
  - All packages pinned at exact versions (no carets on production deps)
affects: [02-webgl-canvas, 03-html-overlay, 04-3d-content, 05-polish-deploy]

# Tech tracking
tech-stack:
  added:
    - vite@6.x
    - react@19.2.4 (exact pin)
    - react-dom@19.2.4 (exact pin)
    - typescript@5.7
    - "@react-three/fiber@9.5.0"
    - "@react-three/drei@10.7.7"
    - three@0.183.2
    - zustand@5.0.11
    - lenis@1.3.17
    - "@pmndrs/detect-gpu@6.0.0"
    - "@fontsource/cormorant-garamond@5.2.11"
    - "@fontsource/inter@5.2.8"
    - tailwindcss@3.4.x
    - postcss + autoprefixer
  patterns:
    - Zustand v5 curried syntax: create<T>()() — double parentheses mandatory for TypeScript inference
    - Write to scroll store via getState().setScroll() in useFrame — never subscribe in useFrame
    - Vite optimizeDeps.exclude for r3f/drei — required to avoid WebGL initialization issues
    - All production dependency versions pinned exactly (no caret) in package.json
    - CSS custom properties as single source of truth; Tailwind maps to vars (not hardcoded values)

key-files:
  created:
    - src/styles/tokens.css
    - src/styles/globals.css
    - src/store/experience.ts
    - src/store/scroll.ts
    - src/hooks/useExperienceTier.ts
    - src/assets/config.ts
    - src/main.tsx
    - src/App.tsx
    - vite.config.ts
    - tailwind.config.js
    - tsconfig.json + tsconfig.app.json + tsconfig.node.json
    - index.html
    - package.json
  modified: []

key-decisions:
  - "React pinned to exact 19.2.4 (no caret) — r3f v9 requires react >=19 <19.3; caret would allow 19.3+ which would break r3f"
  - "Zustand v5 curried create<T>()() pattern established — all future stores must use this syntax"
  - "Vite scaffold via CLI cancelled due to non-empty directory; files created manually instead (same result)"
  - "Styles (tokens.css, globals.css) created in Task 1 scope to unblock main.tsx import and enable Task 1 build verification"
  - "All 7 color tokens use CSS custom properties as single source of truth; Tailwind extends with var() references"

patterns-established:
  - "Store pattern: Zustand v5 curried create<T>()() — NOT create<T>() which lacks TS inference"
  - "CSS token pattern: All brand values in :root in tokens.css; Tailwind config references via var()"
  - "Import pattern: useExperienceTier importable from both src/store/experience.ts and src/hooks/useExperienceTier.ts"
  - "Asset pattern: All image paths registered in ASSETS manifest; update config.ts to swap placeholders for real assets"

requirements-completed: [FOUND-01, FOUND-02, FOUND-03, FOUND-04, PLSH-03]

# Metrics
duration: 7min
completed: 2026-03-02
---

# Phase 1 Plan 01: Foundation Scaffold Summary

**Vite 6 + React 19.2.4 + TypeScript scaffold with Tailwind v3, self-hosted Cormorant Garamond/Inter fonts, 7-color CSS token system, Zustand v5 scroll and experience-tier stores, and asset manifest — build passes, all packages pinned at exact versions**

## Performance

- **Duration:** 7 min
- **Started:** 2026-03-02T14:34:12Z
- **Completed:** 2026-03-02T14:41:15Z
- **Tasks:** 2
- **Files modified:** 15 created

## Accomplishments

- Vite + React 19 + TypeScript project scaffolded from scratch with all packages at exact pinned versions (no carets on production deps)
- Full design token system: 7 brand colors (`--color-void` through `--color-stone`) and 5 fluid type-scale `clamp()` values in `tokens.css`; Tailwind v3 maps all colors to CSS var references
- Both Zustand v5 stores implemented with curried `create<T>()()` syntax: `useExperienceStore` (tier detection) and `useScrollStore` (scroll progress/Y)
- Self-hosted Cormorant Garamond (weights 300/400/600) and Inter (weights 300/400) via `@fontsource`; preload link in `index.html` prevents FOUT during preloader
- Asset manifest (`src/assets/config.ts`) provides typed `ASSETS` object with placeholder paths and aspect ratios for all 5 property image slots

## Task Commits

Each task was committed atomically:

1. **Task 1: Scaffold project and install all packages at pinned versions** - `a078f0d` (feat)
2. **Task 2: Create design tokens, CSS globals, Zustand stores, and asset manifest** - `3f89e6a` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified

- `package.json` - All production deps pinned exact; React 19.2.4 no caret
- `vite.config.ts` - React plugin + optimizeDeps.exclude for r3f/drei
- `tailwind.config.js` - 7 brand colors via CSS var(), display/body font families
- `postcss.config.js` - PostCSS config for Tailwind
- `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` - TypeScript project references setup
- `index.html` - Font preload for Cormorant Garamond 300 woff2; title "Jardin Lagos"
- `src/main.tsx` - Font imports, globals.css import, minimal React root mount
- `src/App.tsx` - Minimal stub using Tailwind `text-ivory bg-void` utility classes
- `src/vite-env.d.ts` - Vite client type reference
- `src/styles/tokens.css` - 7 color custom properties + 5 type-scale clamp() values in @layer base
- `src/styles/globals.css` - Tailwind directives, cursor ring/dot CSS, glow-drift keyframes
- `src/store/experience.ts` - ExperienceTier type + useExperienceStore + useExperienceTier (Zustand v5)
- `src/store/scroll.ts` - useScrollStore: scrollProgress, scrollY, isScrolling, setScroll
- `src/hooks/useExperienceTier.ts` - Re-export for consistent import path across codebase
- `src/assets/config.ts` - ASSETS manifest: hero, restaurant, spa, events, rooftop with placeholder paths
- `src/components/canvas/.gitkeep` - Directory placeholder for Phase 2 canvas components
- `src/components/html/.gitkeep` - Directory placeholder for Phase 3 HTML overlay components

## Decisions Made

- **React exact pin:** `"react": "19.2.4"` with no caret — r3f v9 requires `react >=19 <19.3`; using caret would allow 19.3+ which breaks r3f compatibility.
- **Zustand v5 curried syntax:** All stores use `create<T>()()` (double parens). The single-paren form `create<T>()` loses TypeScript inference in Zustand v5. This pattern is established as the mandatory convention for all future stores in this project.
- **Styles in Task 1 scope:** `tokens.css` and `globals.css` were created during Task 1 execution because `main.tsx` imports `./styles/globals.css` — the build would fail without them. This is a minor sequencing deviation (styles are listed in Task 2 files) but was necessary for correct Task 1 build verification.
- **Manual scaffold instead of Vite CLI:** `npm create vite` was cancelled by the tool when the target directory was non-empty (contained `.git` and `.planning`). Files were created manually using the same react-ts template content — functionally identical result.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Manual scaffold in place of `npm create vite` CLI**
- **Found during:** Task 1 (Scaffold project)
- **Issue:** `npm create vite@latest . -- --template react-ts` repeatedly cancelled with "Operation cancelled" because the working directory contained existing files (`.git`, `.planning`). The `--no-interactive` flag did not help. The CLI refuses to overwrite non-empty directories even with `--force`.
- **Fix:** Manually created all scaffold files using the `react-ts` template as reference: `package.json`, `tsconfig.json` (project references pattern), `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`. The result is functionally identical to the CLI scaffold.
- **Files modified:** All scaffold files listed above
- **Verification:** `npm run build` exits 0; all packages resolve correctly
- **Committed in:** `a078f0d` (Task 1 commit)

**2. [Rule 3 - Blocking] tokens.css and globals.css created in Task 1 scope**
- **Found during:** Task 1 (first build attempt)
- **Issue:** `main.tsx` imports `./styles/globals.css` which did not exist, causing build failure with "Could not resolve ./styles/globals.css"
- **Fix:** Created `src/styles/tokens.css` and `src/styles/globals.css` as part of Task 1 (plan listed them under Task 2 files). The content is exactly as specified in Task 2 — no change to the files themselves.
- **Files modified:** `src/styles/tokens.css`, `src/styles/globals.css`
- **Verification:** Build passes after creation
- **Committed in:** `a078f0d` (Task 1 commit, since required for Task 1 verification)

---

**Total deviations:** 2 auto-fixed (both Rule 3 — blocking issues)
**Impact on plan:** Both auto-fixes were necessary to complete the tasks. No scope creep. All planned files exist with correct content.

## Issues Encountered

- Vite CLI interactive mode blocks when target directory is non-empty — manual scaffold is the workaround for pre-initialized git repos.
- CSS import order in `globals.css` must place `@import './tokens.css'` before `@tailwind base` — PostCSS processes imports before Tailwind directives.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Build pipeline fully operational: `npm run dev` and `npm run build` work
- All packages at correct pinned versions for Phase 2 (r3f, drei, three, zustand, lenis)
- Design tokens locked in `tokens.css` — Phase 2+ can use Tailwind color utilities (`bg-void`, `text-gold`, etc.)
- Both stores importable and typed — Phase 2 can call `useExperienceStore.getState().setTier()` after GPU detection
- Asset manifest ready — Phase 3 HTML overlay components can reference `ASSETS.hero.placeholder`
- Component directories (`src/components/canvas/`, `src/components/html/`) stubbed for Phase 2/3 population

---
*Phase: 01-foundation*
*Completed: 2026-03-02*

## Self-Check: PASSED

All 13 required files verified present on disk. Commits `a078f0d` and `3f89e6a` confirmed in git log. Build exits 0.
