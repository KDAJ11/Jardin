# Phase 1: Foundation - Research

**Researched:** 2026-03-02
**Domain:** Vite + React + TypeScript scaffold, Tailwind v3, r3f Canvas architecture, detect-gpu, Lenis, SVG preloader, custom cursor, Zustand scroll store
**Confidence:** HIGH (all key packages verified against npm registry; API patterns verified against official docs and GitHub READMEs)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

(All decisions below are "Claude's Discretion" — verified and approved choices from the discuss phase. They are locked for implementation.)

**Color Palette:**
```
--color-void:       #0a0d0a
--color-deep:       #111811
--color-forest:     #1c2e1e
--color-sage:       #3d5c41
--color-gold:       #c9a96e
--color-ivory:      #f2ede4
--color-stone:      #9e9b94
```

**Typography:**
- Display: Cormorant Garamond (weights 300, 400, 600) via Fontsource (self-hosted)
- Body/UI: Inter (weights 300, 400) via Fontsource (self-hosted)
- Type scale uses CSS `clamp()` custom properties
- Wordmark: "JARDIN" in Cormorant Garamond Light (300), tracking 0.4em, all caps

**Preloader:**
- Background: `--color-void`
- SVG letter-path draw animation (stroke-dashoffset technique)
- Sequential left-to-right reveal, then fill to ivory. ~1.8s total
- Sub-text "Victoria Island · Lagos" fades in after wordmark, 0.2s delay
- Fade out: 600ms opacity-0, then unmount. Total ~2.8s
- No progress bar

**Custom Cursor:**
- Desktop only (`pointer: coarse` hidden)
- 16px ivory ring (1px border, 60% opacity) + 4px gold inner dot
- Hover: ring expands 40px, opacity 100%, border gold, dot disappears — 200ms ease
- Click: ring compresses to 10px for 100ms
- `mix-blend-mode: difference`
- `cursor: none` on `html` element for desktop

**GPU Tier Detection:**
- Library: `@pmndrs/detect-gpu`
- Tier 2+ → full (WebGL, particles, postprocessing)
- Tier 1 → reduced (WebGL, no particles, no postprocessing)
- Tier 0 OR WebGL unavailable → static CSS fallback
- Run async before React tree mounts; store result in Zustand
- DPR cap: `Math.min(window.devicePixelRatio, 1.5)` on all tiers
- Expose via `useExperienceTier()` hook returning `'full' | 'reduced' | 'static'`

**Mobile/Low-End CSS Fallback:**
- Trigger: Tier 0 OR `prefers-reduced-motion` OR WebGL unavailable
- CSS gradient background
- Single slow-moving radial gradient CSS animation, 8s infinite
- Centered wordmark + tagline, same fonts

**Lenis Smooth Scroll:**
- Package: `lenis` (confirmed: darkroomengineering, not @studio-freight)
- Config: `lerp: 0.08`, `duration: 1.2`, custom easing
- RAF driven by r3f `useFrame` (not separate RAF) — `autoRaf: false`
- Zustand store: `lenis.on('scroll', ...)` → `store.getState().setScroll(...)` — no React state

**Canvas Architecture:**
- `position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none`
- HTML overlay: `position: relative; z-index: 1`
- DPR capped at 1.5
- `onContextLost` handler shows static fallback
- Disposal convention: every component returns cleanup calling `.dispose()`

**Asset Manifest:**
- `src/assets/config.ts` with placeholder entries and aspectRatio fields

### Claude's Discretion
All implementation decisions above were flagged "Claude's Discretion" in the context, meaning they are established and locked. Phase 1 establishes all foundational patterns.

### Deferred Ideas (OUT OF SCOPE)
- Grain/film texture overlay — noted for v2
- Ambient sound design — requires audio asset, not in scope
- OG image / social share card — Phase 5 or post-launch
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FOUND-01 | User sees a cinematic preloader with wordmark reveal before page content loads | SVG stroke-dashoffset technique verified; Framer Motion `pathLength` alternative identified; CSS @keyframes approach documented |
| FOUND-02 | User experiences a custom bespoke cursor on desktop that reinforces the luxury brand | Pure React + CSS approach confirmed; no library needed; pointer media query detection documented |
| FOUND-03 | User experiences buttery-smooth scrolling via Lenis across all devices | Lenis 1.3.17 confirmed at `lenis` package; `lenis/react` exports verified; r3f `useFrame` + `autoRaf: false` pattern confirmed |
| FOUND-04 | User on a low-end or mobile device sees a graceful CSS-animated fallback instead of WebGL | CSS gradient + @keyframes fallback architecture documented; trigger conditions (tier 0, prefers-reduced-motion, context loss) all verified |
| PLSH-03 | GPU tier is detected on load and experience is automatically degraded for low-end hardware | `@pmndrs/detect-gpu` v6.0.0 confirmed; async `getGPUTier()` API; run-before-render pattern documented; tier 0/1/2/3 thresholds confirmed |
</phase_requirements>

---

## Summary

Phase 1 establishes the complete technical foundation for a luxury 3D web experience. This phase produces no 3D scene content — only the infrastructure containers, detection systems, and experiential primitives that all subsequent phases depend on. Getting the architecture correct in Phase 1 is critical: the Canvas position, Zustand store shape, GPU tier detection timing, and Lenis RAF integration cannot be refactored cheaply after Phase 2 begins.

The primary research finding is a critical package version shift: `@react-three/fiber` is now at **v9.5.0** (was v8 in prior project research). R3F v9 requires React 19 (>=19 <19.3) and Three.js >=0.156 — both compatible with current npm latest (React 19.2.4, Three.js 0.183.2). The TypeScript API has breaking changes: `MeshProps` is removed; use `ThreeElements['mesh']` instead. The `lenis` package has migrated from `@studio-freight/lenis` to the `lenis` npm scope under `darkroomengineering` — confirmed at v1.3.17 with a `lenis/react` sub-export providing `<ReactLenis>` and `useLenis` hook.

`@pmndrs/detect-gpu` has jumped to v6.0.0 (a new major version under the `@pmndrs` scope, migrated from `detect-gpu`). The async `getGPUTier()` API is unchanged in shape, but must be awaited before `ReactDOM.createRoot().render()` to avoid loading-state complexity. Fontsource is the correct approach for self-hosting Google Fonts in Vite — avoids extra network round-trip that Google Fonts CDN introduces, which matters for the Lagos audience on variable 4G.

**Primary recommendation:** Scaffold with `npm create vite@latest jardin-lagos -- --template react-ts`, install r3f v9 + drei v10 + Three.js 0.183, run `@pmndrs/detect-gpu` before React mounts, initialize `lenis/react` with `autoRaf: false`, drive it from r3f `useFrame`, and write scroll progress only to Zustand `getState()` — never React state.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `vite` | 7.3.1 | Build tool, dev server | Fastest HMR, native ESM, excellent Three.js tree-shaking |
| `react` | 19.2.4 | UI framework | Required by r3f v9; concurrent features help 3D frame scheduling |
| `react-dom` | 19.2.4 | DOM renderer | Paired with React |
| `typescript` | 5.x | Type safety | Three.js types excellent; r3f ThreeElements interface |
| `@react-three/fiber` | 9.5.0 | React renderer for Three.js | Declarative scene graph, Phase 1 establishes Canvas shell |
| `three` | 0.183.2 | WebGL engine | Core dependency of r3f |
| `@react-three/drei` | 10.7.7 | r3f helper abstractions | `AdaptiveDpr`, `Html`, `Dispose` needed in Phase 1 |
| `zustand` | 5.0.11 | State management | `getState()` in `useFrame` = zero re-renders; r3f bundles it internally but install separately for stores |
| `lenis` | 1.3.17 | Smooth scroll | Confirmed package name; `lenis/react` sub-export; `autoRaf: false` for r3f |
| `@pmndrs/detect-gpu` | 6.0.0 | GPU tier detection | Async `getGPUTier()`, run before render |
| `tailwindcss` | 4.2.1 | CSS utilities | NOTE: See version decision below |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@fontsource/cormorant-garamond` | 5.2.11 | Self-hosted display font | Import specific weights only (300, 400, 600) |
| `@fontsource/inter` | 5.2.8 | Self-hosted body font | Import weights 300, 400 only |
| `@vitejs/plugin-react` | 5.1.4 | React Fast Refresh + JSX transform | Required Vite plugin |
| `postcss` | — | CSS processing (if Tailwind v3) | Required for v3 setup |
| `autoprefixer` | — | Vendor prefix automation | Required for v3 setup |

### Tailwind Version Decision (HIGH importance)
The prior STACK.md research recommended Tailwind v3.4.x for stability. Current npm latest is v4.2.1. **This is a real choice that must be made now:**

| Option | Package | Setup Style | Risk |
|--------|---------|-------------|------|
| Tailwind v3 (prior recommendation) | `tailwindcss@^3.4` | PostCSS plugin, `tailwind.config.js` | Stable, well-documented, known config |
| Tailwind v4 (current latest) | `tailwindcss@^4` | Vite plugin `@tailwindcss/vite`, no config file | CSS-first config, `@theme` directive, fewer files |

**Recommendation: Use Tailwind v3.4.x.** The CONTEXT.md decisions reference CSS custom properties (`--color-void`, `--color-forest`, etc.) in the traditional Tailwind v3 pattern using `@layer base { :root { ... } }`. The v4 configuration model uses `@theme { --color-void: ... }` inside CSS files — architecturally compatible but a different mental model. Given the June 1, 2026 deadline and that all prior project research was written for v3, use v3. Install: `tailwindcss@^3.4 postcss autoprefixer`.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@fontsource/cormorant-garamond` | Google Fonts `<link>` in index.html | Google CDN adds blocking network round-trip; Fontsource self-hosts in build output — better for Lagos 4G |
| `lenis/react` ReactLenis | Raw `new Lenis()` in `useEffect` | ReactLenis provides context and `useLenis` hook for child components; cleaner for multi-component access |
| `@pmndrs/detect-gpu` | `navigator.hardwareConcurrency` heuristic | detect-gpu uses actual benchmark data; heuristic is unreliable for GPU capability |
| Tailwind v3 CSS variables | Tailwind v4 `@theme` | v4 requires learning new config model under deadline pressure |

**Installation:**
```bash
# Scaffold
npm create vite@latest jardin-lagos -- --template react-ts

# Core 3D stack
npm install three @react-three/fiber @react-three/drei

# State + scroll
npm install zustand lenis

# GPU detection
npm install @pmndrs/detect-gpu

# Fonts (self-hosted)
npm install @fontsource/cormorant-garamond @fontsource/inter

# Tailwind v3 (dev dependencies)
npm install -D tailwindcss@^3.4 postcss autoprefixer

# Initialize Tailwind
npx tailwindcss init -p
```

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── assets/
│   └── config.ts           # Asset manifest (placeholder URLs + aspectRatios)
├── components/
│   ├── canvas/             # All R3F (WebGL) components — NEVER use DOM here
│   │   └── SceneRoot.tsx   # <Canvas> wrapper, Suspense, context loss handler
│   └── html/               # All React (DOM) components
│       ├── Preloader.tsx   # SVG wordmark animation
│       ├── CustomCursor.tsx # Desktop cursor
│       └── CssFallback.tsx  # Static tier CSS experience
├── hooks/
│   ├── useExperienceTier.ts # Returns 'full' | 'reduced' | 'static'
│   └── useCursor.ts         # Cursor state logic
├── store/
│   ├── scroll.ts            # Zustand: scrollProgress, scrollY, setScroll
│   └── experience.ts        # Zustand: experienceTier, setTier
├── styles/
│   ├── tokens.css           # CSS custom properties (colors, type scale, spacing)
│   └── globals.css          # Tailwind directives, @layer base, font imports
└── main.tsx                 # detect-gpu BEFORE createRoot
```

### Pattern 1: GPU Detection Before React Mounts
**What:** Run `getGPUTier()` async before `ReactDOM.createRoot().render()`. Write result to Zustand store via `getState()`. First render has tier available — no loading state needed.
**When to use:** Always. This is the only correct timing for this project.
**Example:**
```typescript
// src/main.tsx
// Source: @pmndrs/detect-gpu README + verified pattern
import { getGPUTier } from '@pmndrs/detect-gpu'
import { createRoot } from 'react-dom/client'
import { useExperienceStore } from './store/experience'
import App from './App'

;(async () => {
  // Run BEFORE React mounts — result available on first render
  const gpuTier = await getGPUTier()
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let tier: 'full' | 'reduced' | 'static'
  if (gpuTier.tier === 0 || !gpuTier || prefersReduced) {
    tier = 'static'
  } else if (gpuTier.tier === 1) {
    tier = 'reduced'
  } else {
    tier = 'full'
  }

  // Write to Zustand via getState — no React needed yet
  useExperienceStore.getState().setTier(tier)

  createRoot(document.getElementById('root')!).render(<App />)
})()
```

### Pattern 2: Lenis + r3f useFrame RAF Integration
**What:** Initialize Lenis with `autoRaf: false`. Drive `lenis.raf(time)` inside r3f's `useFrame` to keep both systems on the same RAF tick. Write scroll progress to Zustand `getState()` — never React state.
**When to use:** Only one RAF loop should exist on the page. r3f owns it. Lenis defers to it.
**Example:**
```typescript
// src/components/html/LenisProvider.tsx
// Source: darkroomengineering/lenis README + lenis/react docs
import { ReactLenis, useLenis } from 'lenis/react'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { useScrollStore } from '../../store/scroll'

function LenisFrameDriver() {
  // This component lives INSIDE <Canvas> to access useFrame
  const lenisRef = useRef<any>(null)

  useFrame((_, delta) => {
    lenisRef.current?.lenis?.raf(performance.now())
  })

  return null
}

// Wrap app root with ReactLenis (autoRaf: false)
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<any>(null)

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        lerp: 0.08,
        duration: 1.2,
        autoRaf: false,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      }}
    >
      {children}
    </ReactLenis>
  )
}
```

```typescript
// Scroll listener — in a useEffect, NOT on every scroll event
// Write to Zustand getState() — zero React re-renders
useLenis(({ scroll, progress }) => {
  useScrollStore.getState().setScroll(scroll, progress)
})
```

### Pattern 3: Zustand Scroll Store — getState Pattern
**What:** Scroll progress is written and read through Zustand `getState()` — bypassing React's render cycle entirely. Components that need scroll for animation use `useFrame(() => { const p = useScrollStore.getState().scrollProgress; ... })`, not `useScrollStore(s => s.scrollProgress)`.
**When to use:** Any value updated at 60fps. Never use React state for per-frame values.
**Example:**
```typescript
// src/store/scroll.ts
// Source: ARCHITECTURE.md + zustand v5 docs
import { create } from 'zustand'

interface ScrollState {
  scrollProgress: number  // 0.0 to 1.0
  scrollY: number         // raw pixels
  isScrolling: boolean
  setScroll: (y: number, progress: number) => void
}

export const useScrollStore = create<ScrollState>()((set) => ({
  scrollProgress: 0,
  scrollY: 0,
  isScrolling: false,
  setScroll: (y, progress) => set({ scrollY: y, scrollProgress: progress }),
}))
```

```typescript
// In any r3f component — NO subscription, NO re-render
useFrame(() => {
  const { scrollProgress } = useScrollStore.getState()
  // mutate mesh ref directly
  if (meshRef.current) {
    meshRef.current.rotation.y = scrollProgress * Math.PI * 2
  }
})
```

### Pattern 4: Canvas Architecture — Fixed Behind HTML
**What:** Canvas is `position: fixed`, full viewport, `z-index: 0`, `pointer-events: none`. HTML content is `position: relative`, `z-index: 1`, normal document flow.
**When to use:** Always. This is the only architecture that works correctly with native scroll.
**Example:**
```tsx
// src/App.tsx
function App() {
  const tier = useExperienceTier()

  return (
    <>
      {/* Fixed 3D canvas — behind everything */}
      {tier !== 'static' && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0,
            width: '100%', height: '100%',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        >
          <Canvas
            dpr={[1, 1.5]}
            gl={{ powerPreference: 'high-performance', antialias: tier === 'full' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault()
                // Unmount canvas, show CSS fallback
              })
            }}
          >
            <SceneRoot />
          </Canvas>
        </div>
      )}

      {/* HTML overlay — normal flow, above canvas */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {tier === 'static' ? <CssFallback /> : <HtmlContent />}
      </div>
    </>
  )
}
```

### Pattern 5: SVG Stroke-Dashoffset Preloader
**What:** Each SVG letter path has `strokeDasharray` and `strokeDashoffset` set to the path's `getTotalLength()`. Animating `strokeDashoffset` from `length` to `0` draws the stroke. Then fill opacity animates from 0 to 1.
**When to use:** For the JARDIN wordmark preloader — the "ink flowing" feel the context specifies.
**Example:**
```typescript
// Approach A: Pure CSS @keyframes (recommended — simplest, no JS dependency)
// Set stroke-dasharray and stroke-dashoffset to path length in CSS
// Animate stroke-dashoffset: pathLength -> 0 via @keyframes

// Approach B: Framer Motion (cleaner stagger control)
import { motion } from 'framer-motion'

const letterVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (i: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.8, delay: i * 0.15, ease: 'easeInOut' },
      opacity: { duration: 0.01, delay: i * 0.15 },
    },
  }),
}

// Each <path> in the SVG:
// <motion.path variants={letterVariants} initial="hidden" animate="visible" custom={index} />
```

### Anti-Patterns to Avoid
- **Multiple `<Canvas>` elements:** Each creates a WebGL context. Browsers cap at 8-16. Mobile hits this limit. One canvas only.
- **`useState` for scroll position:** Triggers re-renders at 60fps = 3,600 re-renders/minute. Use Zustand `getState()` in `useFrame`.
- **Calling `getGPUTier()` inside a React component:** The async detection creates a loading flash. Call it before `createRoot().render()`.
- **`@studio-freight/lenis`:** Deprecated. Use `lenis` from darkroomengineering.
- **`lenis` with `autoRaf: true` alongside r3f:** Creates two RAF loops competing for the main thread. Set `autoRaf: false` and drive from `useFrame`.
- **`import * as THREE from 'three'`:** Imports all of Three.js (~600KB). Use named imports for tree-shaking.
- **`new THREE.Vector3()` inside `useFrame`:** Creates a new object every frame → continuous GC pressure. Create once with `useMemo` or at module scope.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Smooth scroll | Custom `requestAnimationFrame` scroll interpolation | `lenis` + `lenis/react` | Edge cases: momentum, touch normalization, scroll restoration, RAF sync |
| GPU capability detection | `navigator.hardwareConcurrency` heuristic | `@pmndrs/detect-gpu` | GPU tier ≠ CPU cores; detect-gpu uses actual benchmark database |
| Font self-hosting | Download `.woff2` files manually and add `@font-face` | `@fontsource/cormorant-garamond`, `@fontsource/inter` | Fontsource handles subsetting, font-display, file paths automatically |
| SVG path drawing animation | Manual `stroke-dasharray` calculation in JS | Framer Motion `pathLength` or CSS `getTotalLength()` once | Framer Motion abstracts the dashoffset math; CSS `getTotalLength()` is a well-known pattern |
| DPR adaptive rendering | Manual pixel ratio throttle | `@react-three/drei` `<AdaptiveDpr pixelated>` | Automatically reduces DPR when frame rate drops below target |
| WebGL context loss recovery | Custom `webglcontextlost` handler with full re-init | r3f `Canvas onCreated` + `setShowFallback(true)` | Full context recovery is extremely complex; fallback to CSS is the right user experience |

**Key insight:** In the r3f/pmndrs ecosystem, nearly every infrastructure problem (font loading, scroll, GPU detection, adaptive rendering) has a well-maintained, battle-tested solution. Building custom versions introduces edge cases that will surface in production under the Lagos 4G + mobile conditions.

---

## Common Pitfalls

### Pitfall 1: R3F v9 TypeScript Breaking Changes
**What goes wrong:** Code using `MeshProps`, `BoxGeometryProps`, `PointLightProps` etc. imported from `@react-three/fiber` will fail to compile. These explicit exports were removed.
**Why it happens:** v9 moved to a dynamic JSX type mapping system.
**How to avoid:** Use `ThreeElements['mesh']`, `ThreeElements['boxGeometry']` etc. from `@react-three/fiber`. When writing r3f JSX, TypeScript infers correctly without explicit prop type imports in most cases.
**Warning signs:** `Property 'MeshProps' does not exist on type...` TypeScript error on import.

### Pitfall 2: Lenis `autoRaf: true` Double RAF Loop
**What goes wrong:** If `autoRaf` defaults to `false` (it does in 1.3.17 per README — VERIFY on install), or if set to `true`, Lenis creates its own RAF loop independent of r3f. Two RAF loops compete for the main thread, causing scroll and render to desync, producing jitter especially on mobile.
**Why it happens:** Lenis's default may change across versions. Always explicitly set `autoRaf: false` when using with r3f.
**How to avoid:** Explicitly pass `options={{ autoRaf: false }}` to `<ReactLenis>`. Drive `lenis.raf(time)` from `useFrame`.
**Warning signs:** Scroll feels doubled or has micro-jitter even on desktop.

### Pitfall 3: detect-gpu Benchmark Data CDN
**What goes wrong:** `@pmndrs/detect-gpu` fetches benchmark data from `https://unpkg.com/@pmndrs/detect-gpu@{version}/dist/benchmarks` by default. This is an external CDN request that may be slow on Nigerian networks or blocked by corporate firewalls. A slow benchmark fetch delays the entire `getGPUTier()` await, which blocks `ReactDOM.createRoot().render()`.
**Why it happens:** The benchmark database cannot be bundled inline (it's large). CDN is the default.
**How to avoid:** Download the benchmarks tarball and self-host at `/benchmarks/`. Pass `benchmarksURL: '/benchmarks'` to `getGPUTier()`. This serves the data from your own Vercel CDN, same edge as the app.
**Warning signs:** `getGPUTier()` takes >2 seconds before page shows anything.

### Pitfall 4: React 19 Version Constraint for R3F v9
**What goes wrong:** R3F v9 peerDep is `react: ">=19 <19.3"`. React 19.3+ would technically be out of range. If React bumps to 19.3 before launch (June 2026), r3f peer warnings will appear. The r3f team addresses this but may not have updated the constraint.
**Why it happens:** React 19.2 bumped the internal reconciler version in a non-backward-compatible way, forcing r3f to pin the range.
**How to avoid:** Pin `"react": "19.2.4"` in `package.json` (not `^19`). Only upgrade after verifying r3f compatibility.
**Warning signs:** npm peer dependency warnings mentioning react version.

### Pitfall 5: Font FOUT Destroying Preloader Luxury Feel
**What goes wrong:** If Cormorant Garamond hasn't loaded when the SVG preloader renders, the browser falls back to a system serif, the letter metrics are wrong, and the SVG paths don't match the fallback font. The preloader looks broken.
**Why it happens:** Font loading is async. Even with Fontsource self-hosting, if the CSS `@import` for font files isn't processed before the preloader renders, FOUT occurs.
**How to avoid:** Add `<link rel="preload">` for the specific Cormorant Garamond 300 woff2 file in `index.html`. Use `font-display: block` for the preloader font specifically (block rendering until font loads — acceptable for a preloader). The SVG in the preloader should use `<path>` data, not live `<text>` elements — path data doesn't depend on font loading.
**Warning signs:** Preloader letter shapes look different between first load and subsequent loads.

### Pitfall 6: Zustand v5 Double Parentheses Syntax
**What goes wrong:** TypeScript code using `create<State>(fn)` (single parentheses, v4 style) produces type errors with Zustand v5 when using middleware.
**Why it happens:** Zustand v5 TypeScript guide requires `create<State>()((set) => ...)` (curried double parentheses) for correct middleware type inference.
**How to avoid:** Always use the curried form: `const useStore = create<StoreType>()((set) => ({ ... }))`.
**Warning signs:** Middleware type errors or `set` parameter typed as `any`.

---

## Code Examples

Verified patterns from official sources:

### Tailwind v3 Config with CSS Custom Properties
```typescript
// tailwind.config.js
// Source: tailwindcss.com/docs/guides/vite (v3)
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: 'var(--color-void)',
        deep: 'var(--color-deep)',
        forest: 'var(--color-forest)',
        sage: 'var(--color-sage)',
        gold: 'var(--color-gold)',
        ivory: 'var(--color-ivory)',
        stone: 'var(--color-stone)',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

```css
/* src/styles/tokens.css */
@layer base {
  :root {
    --color-void:   #0a0d0a;
    --color-deep:   #111811;
    --color-forest: #1c2e1e;
    --color-sage:   #3d5c41;
    --color-gold:   #c9a96e;
    --color-ivory:  #f2ede4;
    --color-stone:  #9e9b94;

    --type-display:  clamp(3.5rem, 8vw, 7rem);
    --type-title:    clamp(2rem, 4vw, 3.5rem);
    --type-heading:  clamp(1.25rem, 2vw, 1.75rem);
    --type-body:     clamp(0.9rem, 1.2vw, 1rem);
    --type-label:    0.75rem;
  }
}
```

### Font Loading in main.tsx
```typescript
// src/main.tsx — import specific weights only
// Source: Fontsource official install docs
import '@fontsource/cormorant-garamond/300.css'   // Light — preloader wordmark
import '@fontsource/cormorant-garamond/400.css'   // Regular
import '@fontsource/cormorant-garamond/600.css'   // SemiBold
import '@fontsource/inter/300.css'                 // Light
import '@fontsource/inter/400.css'                 // Regular
```

```html
<!-- index.html — preload the preloader font to prevent FOUT -->
<!-- Path depends on Fontsource version; check node_modules after install -->
<link
  rel="preload"
  href="/node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-300-normal.woff2"
  as="font"
  type="font/woff2"
  crossorigin="anonymous"
/>
```

### Experience Tier Store
```typescript
// src/store/experience.ts
// Source: zustand v5 docs — curried create<T>()()
import { create } from 'zustand'

export type ExperienceTier = 'full' | 'reduced' | 'static'

interface ExperienceState {
  tier: ExperienceTier
  setTier: (tier: ExperienceTier) => void
}

export const useExperienceStore = create<ExperienceState>()((set) => ({
  tier: 'static', // conservative default — overwritten before first render
  setTier: (tier) => set({ tier }),
}))

// Hook for components
export function useExperienceTier(): ExperienceTier {
  return useExperienceStore((s) => s.tier)
}
```

### Custom Cursor Component
```typescript
// src/components/html/CustomCursor.tsx
// Source: no library needed — pure React + CSS
import { useEffect, useRef } from 'react'

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Hide on coarse pointer (touch) — no cursor on mobile
    if (window.matchMedia('(pointer: coarse)').matches) return

    const onMove = (e: MouseEvent) => {
      if (!ringRef.current || !dotRef.current) return
      ringRef.current.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px)`
      dotRef.current.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 2}px)`
    }

    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <>
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </>
  )
}
```

```css
/* In globals.css */
@media (pointer: fine) {
  html { cursor: none; }

  .cursor-ring {
    position: fixed;
    top: 0; left: 0;
    width: 40px; height: 40px;
    border-radius: 50%;
    border: 1px solid rgba(242, 237, 228, 0.6); /* --color-ivory at 60% */
    mix-blend-mode: difference;
    pointer-events: none;
    z-index: 9999;
    transition: width 200ms ease, height 200ms ease, border-color 200ms ease, opacity 200ms ease;
    will-change: transform;
  }

  .cursor-dot {
    position: fixed;
    top: 0; left: 0;
    width: 4px; height: 4px;
    border-radius: 50%;
    background: var(--color-gold);
    pointer-events: none;
    z-index: 9999;
    will-change: transform;
  }
}
```

### Vite Config with r3f Support
```typescript
// vite.config.ts
// Source: Vite official docs + @vitejs/plugin-react
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Three.js needs this for proper tree-shaking
  optimizeDeps: {
    exclude: ['@react-three/fiber', '@react-three/drei'],
  },
})
```

### CSS Fallback for Static Tier
```tsx
// src/components/html/CssFallback.tsx
export function CssFallback() {
  return (
    <div className="css-fallback">
      <div className="css-fallback__glow" />
      <div className="css-fallback__content">
        <h1 className="css-fallback__wordmark">JARDIN</h1>
        <p className="css-fallback__tagline">Victoria Island · Lagos</p>
      </div>
    </div>
  )
}
```

```css
/* The fallback should look like an intentional design choice */
.css-fallback {
  position: fixed;
  inset: 0;
  background: linear-gradient(160deg, #1c2e1e 0%, #0a0d0a 60%, #111811 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.css-fallback__glow {
  position: absolute;
  width: 60vmax;
  height: 60vmax;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%);
  animation: glow-drift 8s ease-in-out infinite alternate;
}

@keyframes glow-drift {
  from { transform: translate(-10%, -10%) scale(1); }
  to   { transform: translate(10%, 10%) scale(1.1); }
}

@media (prefers-reduced-motion: reduce) {
  .css-fallback__glow { animation-play-state: paused; }
}
```

### Asset Manifest
```typescript
// src/assets/config.ts
// Source: CONTEXT.md Specific Ideas + PITFALLS.md M2
export const ASSETS = {
  hero:       { placeholder: '/placeholders/hero.jpg',       aspectRatio: '16/9' },
  restaurant: { placeholder: '/placeholders/restaurant.jpg', aspectRatio: '4/3'  },
  spa:        { placeholder: '/placeholders/spa.jpg',        aspectRatio: '4/3'  },
  events:     { placeholder: '/placeholders/events.jpg',     aspectRatio: '4/3'  },
  rooftop:    { placeholder: '/placeholders/rooftop.jpg',    aspectRatio: '16/9' },
} as const

export type AssetKey = keyof typeof ASSETS
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@studio-freight/lenis` | `lenis` (darkroomengineering) | ~2024 | Import path changes; `lenis/react` sub-export added |
| `detect-gpu` (npm) | `@pmndrs/detect-gpu` | Late 2025 | Scoped to pmndrs org; v6 major release |
| `@react-three/fiber` v8 | `@react-three/fiber` v9 | 2025 | React 19 support; TypeScript types overhauled; `MeshProps` removed |
| Tailwind v4 PostCSS | Tailwind v4 Vite plugin | Early 2025 | Config model completely changed; project uses v3 |
| Google Fonts `<link>` | Fontsource npm package | Ongoing | Self-hosted in build output; no extra DNS lookup |
| `create<T>(fn)` Zustand | `create<T>()(fn)` curried | Zustand v5 | Required for TypeScript + middleware type correctness |

**Deprecated/outdated:**
- `@studio-freight/lenis`: Deprecated — use `lenis` from darkroomengineering
- `detect-gpu` (unscoped): Superseded by `@pmndrs/detect-gpu`
- `MeshProps` from `@react-three/fiber`: Removed in v9; use `ThreeElements['mesh']`
- `react-lenis` (standalone package): Merged into `lenis/react` sub-export of main `lenis` package
- `create-vite` v6: Current is v8.3.0; `npm create vite@latest` will use it automatically

---

## Open Questions

1. **Lenis `autoRaf` default value in v1.3.17**
   - What we know: README says `autoRaf` defaults to `false`. The option exists.
   - What's unclear: Some older lenis versions defaulted to `true`. Verify on first install by checking if scroll jitter occurs without explicit `autoRaf: false`.
   - Recommendation: Always explicitly set `options={{ autoRaf: false }}` in `<ReactLenis>`. Do not rely on the default.

2. **detect-gpu benchmarks CDN latency from Nigeria**
   - What we know: Default uses `unpkg.com` CDN. `getGPUTier()` is awaited before `createRoot()`.
   - What's unclear: Whether unpkg has sufficient PoP coverage for Lagos 4G speeds. A 500ms benchmark fetch blocking first render would be noticeable.
   - Recommendation: Self-host the benchmarks tarball. Download from `@pmndrs/detect-gpu` package (`dist/benchmarks/`) into `public/benchmarks/`. Pass `benchmarksURL: '/benchmarks'` to `getGPUTier()` in production.

3. **Preloader SVG source — path data vs live text**
   - What we know: SVG letter paths for Cormorant Garamond Light would need to be exported from design software (Figma, Illustrator).
   - What's unclear: Whether the wordmark SVG will be designed/exported as `<path>` elements or as `<text>` elements. Path elements don't depend on font loading; text elements do.
   - Recommendation: Export "JARDIN" wordmark as SVG `<path>` data from Figma, NOT as `<text>`. This eliminates font-loading dependency in the preloader and guarantees identical rendering everywhere.

4. **R3F v9 peer constraint `react: ">=19 <19.3"`**
   - What we know: React is currently at 19.2.4, within range. The constraint is due to a reconciler API change.
   - What's unclear: Whether this constraint will be updated before June 2026 launch, or whether React will release 19.3+ before then.
   - Recommendation: Pin `"react": "19.2.4"` (exact, no caret) in package.json. Review before any React upgrade.

---

## Sources

### Primary (HIGH confidence)
- `npm info lenis` — confirmed package name `lenis` at version 1.3.17, maintainer darkroomengineering
- `npm info @pmndrs/detect-gpu` — confirmed v6.0.0, `@pmndrs` scope, MIT
- `npm info @react-three/fiber` — confirmed v9.5.0, peerDeps `react: ">=19 <19.3"`, `three: ">=0.156"`
- `npm info @react-three/drei` — confirmed v10.7.7, peerDeps `@react-three/fiber: "^9.0.0"`
- `npm info three` — confirmed v0.183.2
- `npm info react` — confirmed v19.2.4
- `npm info zustand` — confirmed v5.0.11, zero runtime dependencies
- `npm info vite` — confirmed v7.3.1
- `npm info tailwindcss` — confirmed v4.2.1 (project uses v3.4.x)
- `npm info @fontsource/cormorant-garamond` — confirmed v5.2.11
- `npm info @fontsource/inter` — confirmed v5.2.8
- `npm info create-vite` — confirmed v8.3.0

### Secondary (MEDIUM confidence)
- [darkroomengineering/lenis README via WebFetch](https://github.com/darkroomengineering/lenis/blob/main/README.md) — `autoRaf: false` option, `lenis.raf(time)` call pattern
- [lenis/react README via WebFetch](https://github.com/darkroomengineering/lenis/blob/main/packages/react/README.md) — `<ReactLenis>`, `useLenis` hook, `ref` access pattern
- [r3f v9 migration guide via WebFetch](https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide) — TypeScript breaking changes, `MeshProps` removal, `ThreeElements` pattern
- [@pmndrs/detect-gpu README via WebFetch](https://github.com/pmndrs/detect-gpu/blob/master/README.md) — `getGPUTier()` async, tier 0-3 definitions, before-render pattern
- [r3f performance pitfalls docs via WebFetch](https://r3f.docs.pmnd.rs/advanced/pitfalls) — `getState()` in `useFrame` confirmed as canonical pattern
- WebSearch: Lenis r3f integration — multiple sources confirm `autoRaf: false` + `useFrame` driving `lenis.raf(time)`
- WebSearch: Zustand v5 TypeScript — curried `create<T>()()` confirmed
- WebSearch: Fontsource for Vite+React — `@fontsource/cormorant-garamond` npm install + weight-specific imports
- WebSearch: Tailwind v3 Vite setup — PostCSS, `tailwind.config.js`, `@tailwind` directives
- WebSearch: SVG stroke-dashoffset — CSS `@keyframes` and Framer Motion `pathLength` patterns

### Tertiary (LOW confidence)
- detect-gpu Lagos CDN latency estimate — no direct data; extrapolated from known unpkg CDN PoP geography

---

## Metadata

**Confidence breakdown:**
- Standard stack versions: HIGH — all verified directly via npm registry
- Architecture patterns: HIGH — all verified via official docs and README files
- Lenis r3f integration: HIGH — confirmed against official README and community sources
- detect-gpu API: HIGH — confirmed against official README
- SVG preloader technique: HIGH — well-documented CSS/web standard
- Tailwind v3 vs v4 decision: HIGH — both options researched; v3 recommendation justified
- Lagos CDN latency concern: LOW — no direct measurement data

**Research date:** 2026-03-02
**Valid until:** 2026-04-02 (30 days — stable ecosystem, but check r3f peer constraint if React bumps)
