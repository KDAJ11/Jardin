# Architecture Patterns: 3D Immersive Luxury Landing Page

**Domain:** High-fidelity 3D web experience — luxury brand hype page
**Researched:** 2026-03-02
**Confidence note:** External tooling (WebSearch, WebFetch, Context7) was unavailable during this session. All findings are drawn from training knowledge (cutoff August 2025) covering react-three-fiber v8/v9, Three.js r160+, @react-spring/three, @react-three/drei, and Framer Motion. Confidence levels marked per section.

---

## Recommended Architecture

### Mental Model: One Scene, Many Acts

The single most important architectural decision is:

**Use ONE Three.js scene with one persistent Canvas, driven by scroll position. Do NOT use multiple separate Canvas elements.**

Rationale:
- Each `<Canvas>` creates its own WebGL context. Browsers cap WebGL contexts at 8-16. Two or more canvases will cause context loss on mobile.
- A single scene allows objects to interact (shared lighting, shadows, reflections) which is critical for luxury aesthetics.
- Camera transitions between "sections" are smoother than scene swaps — a continuous camera path through one world feels premium.
- Asset reuse (textures, geometries, lights) is only possible within one scene.

**Confidence: HIGH** — This is the established pattern used by every major award-winning 3D site (Bruno Simon, Awwwards nominees). Multiple-canvas approaches are a known pitfall.

---

## System Overview

```
Browser
│
├── HTML Shell (index.html)
│   ├── <div id="root">
│   │   ├── <ScrollContainer>          ← drives scroll position into Zustand
│   │   │   ├── <ScrollSections>       ← invisible HTML sections that define scroll length
│   │   │   └── <HtmlOverlayLayer>     ← React Portal: text, buttons, nav (z-index above canvas)
│   │   │
│   │   └── <CanvasLayer>              ← position: fixed, full viewport, pointer-events: none
│   │       └── <Canvas>               ← react-three-fiber, ONE WebGL context
│   │           ├── <SceneRoot>
│   │           │   ├── <Camera>       ← animated by scroll state
│   │           │   ├── <Lighting>
│   │           │   ├── <Environment>  ← HDR/IBL
│   │           │   ├── <Section_Hero>
│   │           │   ├── <Section_Product>
│   │           │   ├── <Section_Material>
│   │           │   ├── <Section_Story>
│   │           │   └── <Section_CTA>
│   │           └── <PostProcessing>   ← @react-three/postprocessing
```

---

## Component Boundaries

| Component | Layer | Responsibility | Communicates With |
|-----------|-------|---------------|-------------------|
| `ScrollContainer` | HTML | Manages native browser scroll, emits `scrollProgress` (0–1) | Zustand scroll store |
| `HtmlOverlayLayer` | HTML | Renders all 2D text, nav, CTAs via React Portal on top of canvas | Zustand active-section store |
| `CanvasLayer` | CSS | `position: fixed; top:0; left:0; width:100vw; height:100vh; pointer-events: none` — keeps canvas out of document flow | None (pure CSS) |
| `Canvas` (R3F) | WebGL | Single WebGL context; orchestrates render loop | R3F internals |
| `SceneRoot` | R3F | Mounts all 3D scene children; hosts `<Suspense>` for asset loading | Asset store, scroll store |
| `Camera` (R3F) | R3F | Reads `scrollProgress`, follows a pre-defined spline path | Zustand scroll store via `useFrame` |
| `Section_*` (R3F) | R3F | Each section's 3D objects, visible/animated based on scroll range | Zustand scroll store |
| `PostProcessing` | R3F | Bloom, chromatic aberration, vignette, film grain | `useFrame` render loop |
| `AssetLoader` | Logic | `useGLTF`, `useTexture` preloads; manages LOD swaps | R3F Suspense, Asset store |
| `ScrollStore` | State | Zustand: `scrollProgress`, `activeSection`, `isScrolling` | All layers |

---

## Data Flow: Scroll Position Drives the 3D Scene

This is the core coupling. The architecture uses a unidirectional flow:

```
Native scroll event
        │
        ▼
ScrollContainer (useScroll or manual listener)
        │  writes scrollProgress: 0.0 → 1.0
        ▼
Zustand ScrollStore
        │  read via useFrame (inside R3F render loop — NOT React re-renders)
        ▼
Camera.useFrame()  →  lerp camera position along CatmullRom spline
Section_*.useFrame() → lerp object positions, opacity, rotation per section range
PostProcessing.useFrame() → modulate bloom intensity, vignette per section
```

### Critical constraint: NO React re-renders in the animation loop

All per-frame updates MUST happen inside `useFrame()` callbacks that directly mutate Three.js object properties (`mesh.position.x = ...`, `mesh.material.opacity = ...`). Never write scroll values to React state on every frame — this causes thousands of re-renders per second and destroys performance.

**Pattern: zustand + useFrame (correct)**
```typescript
// In ScrollContainer (HTML layer)
const handleScroll = useCallback(() => {
  const progress = window.scrollY / (document.body.scrollHeight - window.innerHeight);
  useScrollStore.getState().setScrollProgress(progress); // direct set, no re-render
}, []);

// In a 3D section component (R3F layer)
useFrame(() => {
  const { scrollProgress } = useScrollStore.getState(); // getState() = no subscription
  const sectionProgress = mapRange(scrollProgress, 0.2, 0.4, 0, 1); // clamp to section
  meshRef.current.position.y = lerp(meshRef.current.position.y, targetY * sectionProgress, 0.1);
});
```

**Confidence: HIGH** — This pattern (zustand getState in useFrame) is the established standard in the react-three-fiber ecosystem as of 2024–2025.

---

## Scene Management: Camera Path Architecture

### Recommended: CatmullRom Spline Camera Path

Define a spline through world-space waypoints, one waypoint per section. As scroll progresses from 0 to 1, the camera moves along the spline. This creates the "fly-through" luxury feel.

```typescript
// Define once at module level (not reactive)
const cameraPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 8),    // Hero: front-on view of product
  new THREE.Vector3(4, 1, 5),    // Product: side reveal angle
  new THREE.Vector3(-2, 2, 3),   // Material: close-up elevated
  new THREE.Vector3(0, 0, 10),   // Story: wide establishing
  new THREE.Vector3(0, -1, 6),   // CTA: low dramatic angle
]);

// In Camera component
useFrame(({ camera }) => {
  const t = useScrollStore.getState().scrollProgress;
  const point = cameraPath.getPoint(t);
  camera.position.lerp(point, 0.05); // smooth follow
  // camera.lookAt() toward focus point (also interpolated)
});
```

**Confidence: HIGH** — CatmullRom spline camera is the standard pattern for scroll-driven 3D experiences.

---

## HTML UI Overlaying the 3D Canvas

### CSS Architecture (the correct approach)

The HTML overlay sits in the normal document flow. The canvas is fixed and behind it. This avoids R3F's `<Html>` component for primary UI (which has performance and z-index issues at scale).

```css
/* Canvas layer — fixed, behind everything */
.canvas-layer {
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  z-index: 0;
  pointer-events: none; /* HTML captures pointer events */
}

/* Scroll container — sits above canvas in stacking context */
.scroll-container {
  position: relative;
  z-index: 1;
  /* height is TALL — sets scroll length */
  height: 600vh; /* 6 sections × 100vh */
}

/* HTML overlay sections — transparent backgrounds */
.html-section {
  position: sticky;
  top: 0;
  height: 100vh;
  pointer-events: none; /* pass-through except interactive elements */
}

/* Interactive elements in HTML overlay get pointer events back */
.html-section button,
.html-section a {
  pointer-events: auto;
}
```

### When to use R3F's `<Html>` component (drei)

Reserve `<Html>` for labels anchored to 3D objects (product callouts, hover tooltips). Not for primary navigation or section copy.

**Confidence: HIGH** — CSS fixed/sticky overlay is universally preferred over embedded R3F Html for primary UI.

---

## Asset Loading Strategy

### Phase 1: Critical Path (blocks render)
- Scene environment map (HDR, ~2MB compressed EXR)
- Hero model (DRACO-compressed GLTF, LOD 0)
- Key textures for above-the-fold (compressed to KTX2/Basis)

### Phase 2: Eager Prefetch (after first frame)
- Remaining section models (DRACO GLTF)
- Full-resolution textures for sections 2–5
- Audio assets if used

### Phase 3: Lazy / On-Demand
- Ultra-high-res texture variants (only on high-DPR desktop)
- Rare interaction assets

### LOD Implementation

```typescript
// In SceneRoot, provide LOD context
// LOD 0 = high poly (desktop, good GPU)
// LOD 1 = medium poly (mobile, mid-range)
// LOD 2 = low poly or image fallback

const lod = useMemo(() => {
  const gpu = detectGPUTier(); // @pmndrs/detect-gpu
  if (gpu.tier >= 3) return 0;
  if (gpu.tier >= 1) return 1;
  return 2;
}, []);
```

### Texture Pipeline

| Format | Use Case | Compression | Notes |
|--------|----------|-------------|-------|
| KTX2 + Basis Universal | All color/albedo textures | ~75% smaller than PNG | Requires `KTX2Loader` |
| DRACO | All mesh geometry | ~70% smaller GLTF | Built into Three.js |
| EXR (compressed) | HDR environment map | Use `RGBELoader` | One per scene |
| WebP | HTML overlay images | Browser native | Not for WebGL |

**Confidence: HIGH** — KTX2 + DRACO is the current standard for production 3D web as of Three.js r155+.

---

## React + react-three-fiber Component Structure

```
src/
├── components/
│   ├── canvas/                    ← All R3F (WebGL) components
│   │   ├── SceneRoot.tsx          ← <Canvas> wrapper, Suspense, lighting
│   │   ├── SceneCamera.tsx        ← Camera spline animation
│   │   ├── sections/
│   │   │   ├── HeroSection.tsx
│   │   │   ├── ProductSection.tsx
│   │   │   ├── MaterialSection.tsx
│   │   │   ├── StorySection.tsx
│   │   │   └── CTASection.tsx
│   │   ├── shared/
│   │   │   ├── ProductModel.tsx   ← GLTF model with LOD
│   │   │   ├── ParticleField.tsx  ← instanced mesh particles
│   │   │   ├── EnvironmentMap.tsx ← HDR setup
│   │   │   └── PostFX.tsx         ← postprocessing pipeline
│   │   └── loaders/
│   │       └── AssetPreloader.tsx ← useGLTF.preload(), useTexture.preload()
│   │
│   └── html/                      ← All React (DOM) components
│       ├── ScrollContainer.tsx    ← scroll listener, writes to store
│       ├── HtmlOverlay.tsx        ← React Portal over canvas
│       ├── sections/
│       │   ├── HeroText.tsx
│       │   ├── ProductText.tsx
│       │   ├── MaterialText.tsx
│       │   ├── StoryText.tsx
│       │   └── CTAText.tsx
│       └── ui/
│           ├── Navigation.tsx
│           ├── ProgressBar.tsx    ← scroll progress indicator
│           └── LoadingScreen.tsx  ← shown during Suspense
│
├── stores/
│   ├── scrollStore.ts             ← scrollProgress, activeSection
│   └── uiStore.ts                 ← modal, nav state
│
├── hooks/
│   ├── useScrollProgress.ts       ← reads scroll, writes to store
│   ├── useSectionRange.ts         ← maps global scroll to section 0–1
│   └── useGPUTier.ts              ← detect-gpu, sets LOD level
│
└── lib/
    ├── cameraPath.ts              ← CatmullRom spline definition
    ├── sectionConfig.ts           ← section scroll ranges [start, end]
    └── lerpUtils.ts               ← mapRange, smoothstep, damp
```

**Confidence: HIGH** — Separating `canvas/` and `html/` directories is the established convention in the r3f ecosystem (pmndrs starter patterns, react-three-next).

---

## State Management Architecture

**Recommended: Zustand (not Redux, not Context)**

Why Zustand over React Context for scroll state:
- Context causes React tree re-renders. At 60fps scroll, Context would trigger thousands of component re-renders.
- Zustand's `getState()` inside `useFrame()` reads current value without subscribing, breaking the re-render cycle.
- Small bundle size (~1KB), no boilerplate.

```typescript
// stores/scrollStore.ts
import { create } from 'zustand';

interface ScrollState {
  scrollProgress: number;        // 0.0 to 1.0
  activeSection: number;         // 0 to N sections
  isScrolling: boolean;
  setScrollProgress: (p: number) => void;
  setActiveSection: (s: number) => void;
}

export const useScrollStore = create<ScrollState>((set) => ({
  scrollProgress: 0,
  activeSection: 0,
  isScrolling: false,
  setScrollProgress: (p) => set({ scrollProgress: p }),
  setActiveSection: (s) => set({ activeSection: s }),
}));
```

**Confidence: HIGH** — Zustand + getState in useFrame is documented as the correct pattern in pmndrs ecosystem.

---

## Performance Optimization Patterns

### Instancing (Particle Fields, Repeated Geometry)

```typescript
// Use InstancedMesh for any geometry repeated >10 times
// Examples: particle fields, scattered luxury elements, light particles
<instancedMesh ref={ref} args={[geometry, material, COUNT]}>
```

Never use individual `<mesh>` components in a loop for decorative elements.

### Texture Atlases

For luxury material swatches or multi-variant product textures: pack into a single atlas texture with UV offsets rather than switching materials. Material switches flush GPU pipeline.

### Geometry Merging

Static background geometry (architectural elements, surface planes) should be merged with `BufferGeometryUtils.mergeGeometries()` at load time. Reduces draw calls from N to 1.

### Frustum Culling

Three.js enables frustum culling by default. Ensure section objects are positioned far enough off-camera when not in viewport. Do NOT disable `mesh.frustumCulled = false` unless absolutely necessary for large objects.

### `useFrame` Priority and Scheduling

```typescript
// Rendering passes have priority. Lower number = earlier execution.
useFrame(callback, -1)  // camera update (before render)
useFrame(callback, 0)   // default (at render time)
useFrame(callback, 1)   // postprocessing (after render)
```

### Performance Budget Per Section

| Section | Target Draw Calls | Max Triangles | Texture Memory | Target FPS |
|---------|-------------------|---------------|----------------|------------|
| Hero | <50 | 200K | 64MB | 60fps desktop, 30fps mobile |
| Product | <80 | 500K | 128MB | 60fps desktop, 30fps mobile |
| Material | <40 | 100K | 96MB (texture heavy) | 60fps desktop, 30fps mobile |
| Story | <30 | 80K | 32MB | 60fps desktop, 30fps mobile |
| CTA | <20 | 50K | 16MB | 60fps desktop, 30fps mobile |

**Total budget (all sections simultaneously visible):** <200 draw calls, <1M triangles, <256MB GPU memory.

**Confidence: MEDIUM** — These budgets are based on industry norms for mid-2020s award-quality sites. Actual budgets depend on GPU tier distribution of target audience.

---

## Mobile Fallback Architecture

### GPU Tier Detection (HIGH confidence)

Use `@pmndrs/detect-gpu` (or `detect-gpu` package) to assess GPU capability before loading the scene:

```typescript
import { getGPUTier } from 'detect-gpu';

const gpuTier = await getGPUTier();
// tier 0: potato GPU — serve static image fallback
// tier 1: low-end mobile — serve reduced-poly scene, no postprocessing
// tier 2: mid-range — full scene, no heavy postprocessing
// tier 3: high-end desktop — full experience with all effects
```

### Three Architecture Tiers

| Tier | Users | Experience | WebGL? | Postprocessing? |
|------|-------|-----------|--------|-----------------|
| Full | Desktop GPU Tier 2+ | All effects, full poly | Yes | Yes |
| Reduced | Mobile mid-range / Tier 1 | Simplified scene, no bloom/chromatic ab | Yes | No |
| Static Fallback | GPU Tier 0, `prefers-reduced-motion`, SSR | Hero image + CSS animations | No | No |

### `prefers-reduced-motion`

Always check this media query. Users with vestibular disorders or epilepsy use this. If enabled, immediately fall to static fallback or minimal motion mode.

```typescript
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReduced) { /* serve static version */ }
```

**Confidence: HIGH** — Legal and accessibility requirement in many jurisdictions. Non-negotiable for luxury brand (reputational risk).

### Canvas Pixel Ratio Cap

```typescript
<Canvas
  dpr={[1, 2]}  // cap at 2x DPR — never use window.devicePixelRatio directly
  // On 3x DPR devices (high-end phones), 3x = 9x pixel fill rate. Cap at 2x.
/>
```

---

## PostProcessing Pipeline

**Use `@react-three/postprocessing`** (wraps `postprocessing` by vanruesc), NOT Three.js's built-in `EffectComposer`. The pmndrs version is dramatically more performant (uses single-pass rendering).

Recommended effects for luxury aesthetic:
1. **Bloom** — lens flare on product highlights, mandatory for luxury feel
2. **ChromaticAberration** — subtle edge fringing, adds cinematic quality
3. **Vignette** — darkens corners, focuses attention
4. **FilmGrain (Noise)** — adds film texture, reduces banding on gradients
5. **DepthOfField** — only in hero section, expensive, disable on mobile

```typescript
// PostFX.tsx
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export function PostFX() {
  const { scrollProgress } = useScrollStore(); // OK to subscribe here — component mounts once

  return (
    <EffectComposer>
      <Bloom
        luminanceThreshold={0.9}
        luminanceSmoothing={0.9}
        intensity={useScrollStore.getState().activeSection === 0 ? 1.5 : 0.8}
      />
      <ChromaticAberration offset={[0.001, 0.001]} />
      <Vignette eskil={false} offset={0.1} darkness={0.6} />
      <Noise opacity={0.03} />
    </EffectComposer>
  );
}
```

**Confidence: HIGH** — @react-three/postprocessing is the standard; single-pass perf advantage is documented.

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Multiple Canvas Elements
**What:** One `<Canvas>` per section
**Why bad:** Hits browser WebGL context limit (8-16), causes context loss on mobile, no shared lighting/shadows
**Instead:** Single Canvas, camera transitions between sections

### Anti-Pattern 2: React State for Per-Frame Values
**What:** `useState` or React Context for scroll position, animation progress
**Why bad:** Each setState triggers a React re-render. At 60fps this is 3,600 re-renders/minute.
**Instead:** Zustand `getState()` inside `useFrame()` — reads current state without subscription

### Anti-Pattern 3: Loading All Assets Upfront in One Suspense Boundary
**What:** Single `<Suspense fallback={<Loading/>}>` around entire scene
**Why bad:** User sees loading screen for 8-15 seconds before anything renders
**Instead:** Layered Suspense — hero section loads first, sections 2-5 load progressively behind a fade

### Anti-Pattern 4: `useFrame` Inside List-Rendered Components
**What:** Mapping over an array and rendering 100 mesh components each with `useFrame`
**Why bad:** 100 `useFrame` callbacks registered, each executing every frame
**Instead:** One `useFrame` in the parent, using InstancedMesh with buffer updates

### Anti-Pattern 5: Recreating Geometry/Materials on Re-Render
**What:** `new THREE.BoxGeometry(...)` in component body
**Why bad:** Creates new GPU objects every React render, causes memory leaks and stutters
**Instead:** Always wrap in `useMemo(() => new THREE.BoxGeometry(...), [])`

### Anti-Pattern 6: High-Poly Models Without LOD on Mobile
**What:** Serving desktop-quality 1M triangle models to mobile
**Why bad:** GPU fill rate and triangle throughput are 10-20x lower on mobile
**Instead:** DRACO-compressed LOD variants, auto-selected by detect-gpu tier

**Confidence: HIGH** — All six anti-patterns are documented failure modes in the react-three-fiber community (GitHub issues, pmndrs Discord, Awwwards post-mortems).

---

## Suggested Build Order (Phase Dependencies)

```
Phase 1: Foundation (no dependencies)
├── Next.js / Vite scaffold
├── react-three-fiber Canvas setup (single canvas, fixed position)
├── Zustand scroll store
├── ScrollContainer (scroll listener → store)
├── CSS overlay architecture (canvas fixed, HTML above)
└── GPU tier detection + three render tiers

Phase 2: Scene Skeleton (requires Phase 1)
├── SceneRoot with Suspense layers
├── Camera + spline path (placeholder waypoints)
├── Global lighting + HDR environment
├── Section containers (empty, positioned at spline waypoints)
└── Progress bar (HTML) reading from scroll store

Phase 3: Asset Pipeline (requires Phase 2)
├── DRACO + KTX2 loader configuration
├── Hero model (high priority Suspense)
├── LOD switching logic
├── Asset preloader for sections 2–5
└── Loading screen with progress

Phase 4: Section Content (requires Phase 3, parallel per section)
├── Hero section: product reveal animation
├── Product section: 360 rotation + feature callouts
├── Material section: texture swap showcase
├── Story section: environmental narrative
└── CTA section: final composition

Phase 5: HTML Overlay Content (requires Phase 4, mostly parallel with 4)
├── Section copy + typography
├── Navigation with active section indicator
├── CTA buttons + forms
└── Framer Motion entrance animations for text

Phase 6: PostProcessing + Polish (requires Phase 4)
├── Bloom, chromatic aberration, vignette, film grain
├── Section-specific effect modulation
├── Particle systems (instanced mesh)
└── Micro-interactions (hover states, cursor effects)

Phase 7: Performance Hardening (requires Phase 6)
├── Geometry merging for static elements
├── Texture atlas consolidation
├── Mobile perf profiling and LOD tuning
├── Bundle splitting + preload hints
└── Lighthouse / Core Web Vitals pass

Phase 8: Accessibility + Cross-browser (requires Phase 7)
├── prefers-reduced-motion implementation
├── Keyboard navigation for HTML overlay
├── ARIA labels on interactive elements
└── Safari WebGL quirk fixes
```

**Key dependency constraint:** PostProcessing (Phase 6) must come after scene content is stable (Phase 4) — tuning bloom thresholds on placeholder geometry is wasted work.

**Key parallel opportunity:** HTML overlay content (Phase 5) can largely be built in parallel with scene content (Phase 4). The HTML layer has no WebGL dependencies.

**Confidence: HIGH** — This ordering reflects the natural dependency graph and mirrors the build order used in professionally produced 3D web projects.

---

## Scalability Considerations

| Concern | Current Scale (Landing Page) | If Scaled to Product Catalog | Notes |
|---------|------------------------------|------------------------------|-------|
| WebGL context | 1 context, fine | 1 context still fine | Never add contexts |
| Asset size | 5-15MB total | 50-200MB | Need CDN + streaming |
| Scroll complexity | 5 sections, linear | Non-linear branching | Add scroll-routing layer |
| Mobile perf | 30fps target | 30fps target | Baseline stays same |
| SSR/SEO | Static HTML shell | Needs meta per product | R3F is client-only |

---

## Sources

Note: All sources are from training knowledge (cutoff August 2025). External verification was unavailable during this session.

- react-three-fiber documentation — https://docs.pmnd.rs/react-three-fiber (MEDIUM confidence — current as of training cutoff)
- @react-three/drei documentation — https://github.com/pmndrs/drei (MEDIUM confidence)
- @react-three/postprocessing — https://github.com/pmndrs/react-postprocessing (MEDIUM confidence)
- Three.js documentation r160 — https://threejs.org/docs (HIGH confidence for core patterns)
- detect-gpu — https://github.com/pmndrs/detect-gpu (MEDIUM confidence)
- Bruno Simon — Three.js Journey course architecture (HIGH confidence for established patterns)
- Awwwards-level 3D site architecture analysis (MEDIUM confidence — community established norms)
- Zustand documentation — https://docs.pmnd.rs/zustand (HIGH confidence)

**Verification recommended:** Before implementation, confirm current versions of react-three-fiber (v8 vs v9), @react-three/postprocessing API changes, and KTX2Loader import path changes in Three.js r165+.
