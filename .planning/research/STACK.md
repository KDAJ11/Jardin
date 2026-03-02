# Technology Stack

**Project:** Jardin Lagos — 3D Immersive Luxury Hype Page
**Researched:** 2026-03-02
**Confidence Note:** External tools (WebSearch, WebFetch, npm registry) were unavailable during research. Version numbers reflect training data through August 2025. Verify exact versions via `npm info <package> version` before installing.

---

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React | ^19.0.0 | UI component tree, state management | Industry standard; react-three-fiber requires it; ecosystem depth for forms, countdown, conditional rendering. Concurrent mode improves frame scheduling when 3D is running. |
| Vite | ^6.x | Build tool, dev server, bundler | Fastest cold starts in class, native ESM HMR, excellent Three.js/WebGL chunking via Rollup, minimal config overhead. No webpack complexity. |
| TypeScript | ^5.5+ | Type safety across 3D scene graph | Three.js types are excellent; r3f has full TS support; catches scene graph errors at compile time rather than runtime. |

### 3D / WebGL Layer

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Three.js | ^0.169.0 | Core WebGL renderer, geometry, materials, lights | The non-negotiable foundation for browser 3D. Broad device support, mature shader pipeline, GLTF loader, postprocessing stack. |
| @react-three/fiber | ^8.17+ | React renderer for Three.js | Declarative scene graph in JSX; lifecycle aligns with React; avoids manual `useEffect` boilerplate for every Three.js object; allows Suspense for asset loading. For a hype page of this scope (multiple sections, stateful UI alongside 3D) r3f is overwhelmingly better than imperative vanilla Three.js. |
| @react-three/drei | ^9.x | Helper abstractions for r3f | `useGLTF`, `useTexture`, `Environment`, `Float`, `Stars`, `Html`, `ScrollControls`, `Scroll` — eliminates hundreds of lines of boilerplate; battle-tested for luxury/creative sites. |
| @react-three/postprocessing | ^2.x | Visual effects pipeline | Bloom, Depth of Field, Vignette, ChromaticAberration — essential for the cinematic, high-end look. Built on pmndrs/postprocessing which wraps EffectComposer efficiently. |

**Vanilla Three.js vs react-three-fiber decision:**
Use react-three-fiber. Vanilla Three.js is appropriate for pure canvas experiences with zero UI. Jardin has a form, countdown timer, section labels, CTAs — all of which need React anyway. Mixing an imperative Three.js canvas with a separate React UI tree creates synchronization complexity. r3f lets the scene graph and UI share state naturally. The Pmndrs ecosystem (drei, postprocessing, rapier) is 2025's most active creative WebGL community.

### Animation

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| GSAP | ^3.12+ | Camera tweens, timeline orchestration, element entrances | Industry-standard for premium web animation. The Tween/Timeline API gives frame-accurate control over camera movements and 3D transitions. ScrollTrigger plugin is best-in-class for scroll-linked animation. Free for non-commercial use; Jardin hype page qualifies. |
| @gsap/react | ^2.x | React integration hook for GSAP | `useGSAP` hook handles cleanup automatically, preventing memory leaks from animation timelines in React components. Required when using GSAP inside React. |
| Framer Motion | ^11.x | UI micro-interactions, text reveals, overlay animations | Complements GSAP — use Framer Motion for React component enter/exit transitions (overlay menus, modal form, success states) where declarative `animate` props are faster to write than GSAP timelines. Do NOT use for scroll orchestration or 3D; GSAP owns that domain. |

**Why both GSAP and Framer Motion:**
GSAP owns camera, scroll timeline, 3D transitions. Framer Motion owns React component-level micro-interactions (button hover states, form fade-in, modal mount/unmount). They do not compete; they operate at different layers.

### Scroll Orchestration

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Lenis | ^1.1.x | Smooth scroll, inertia, scroll normalization | Lightest option with best performance profile. Works seamlessly with GSAP ScrollTrigger (one `lenis.on('scroll', ScrollTrigger.update)` call). No virtual scroll pixel-pushing; native scroll events with momentum smoothing. Locomotive Scroll v5 is heavier and introduces layout quirks with fixed 3D canvases. |

**Locomotive Scroll vs Lenis:**
Use Lenis. Locomotive Scroll v5 rewrote on top of Lenis anyway. Lenis is maintained by the same Studio Freight team, is lighter, and has fewer z-index/transform conflicts with full-screen WebGL canvases. Locomotive Scroll's extra layer adds complexity with no benefit for this project.

### Styling

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Tailwind CSS | ^3.4.x | Layout, typography, responsive utilities | Fast iteration on overlay UI, section labels, form, countdown. The luxury aesthetic requires precise typographic control — Tailwind's `font-size`, `tracking`, `leading` utilities handle this well. v4 is in release but introduces breaking changes; use v3.4.x for stability on a tight deadline. |
| CSS Custom Properties (native) | — | Theme tokens: colors, spacing, luxury palette | Tailwind's `@layer base` and CSS variables for the gold/cream/dark palette. Avoids runtime CSS-in-JS overhead. |

**Tailwind v3 vs v4:**
Use v3.4.x. Tailwind v4 (released early 2025) changed the configuration model significantly. For a 3-month deadline project in March 2026, v3.4.x has near-universal support, complete plugin ecosystem, and zero migration risk. Upgrade after launch if desired.

**Tailwind vs CSS Modules:**
Use Tailwind. CSS Modules are excellent for component isolation but add file overhead for a landing page with ~8-10 distinct sections. Tailwind's utility classes applied directly in JSX move faster for UI-heavy hype pages where design iteration happens frequently.

### Email Capture / Waitlist

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Formspree | — | Email waitlist form submissions | Zero backend. Free tier handles up to 50 submissions/month (sufficient for pre-launch). Dashboard exports CSV. Webhook to Mailchimp/ConvertKit available. Single `fetch` POST from the browser. No SDK needed. |

**Alternatives considered:**

- **Netlify Forms**: Only works if deploying to Netlify. If Vercel is chosen for deployment (recommended), Netlify Forms is unavailable. Avoid vendor lock-in here.
- **ConvertKit (now Kit)**: API-based, requires a hidden API key in client-side code (security risk) or a serverless function. Adds complexity for pre-launch. Better as a downstream integration from Formspree webhook than as the form endpoint itself.
- **Resend**: Developer-friendly email API but requires a serverless function. Not needed for a simple form capture.
- **EmailJS**: Works client-side but exposes credentials. Not recommended.

**Recommendation:** Formspree for the form endpoint. If a waitlist sequence is needed (confirmation email, drip), connect Formspree webhook to Kit (ConvertKit) or Mailchimp. This requires zero server code.

### Build Tool

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Vite | ^6.x | Development server, production bundler | Native ESM, instant HMR for React + Three.js, excellent tree-shaking of unused Three.js modules (critical — Three.js is large). `vite-plugin-glsl` for inline shader files. Rollup-based production build gives fine-grained code splitting. |

**Vite plugins needed:**
- `vite-plugin-glsl` — Import `.glsl` / `.vert` / `.frag` shader files as strings
- `@vitejs/plugin-react` — React Fast Refresh + JSX transform

### Deployment

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Vercel | — | Hosting, CDN, edge network | Best-in-class static site CDN for React/Vite projects. Zero config deploy from Git. Automatic preview URLs per branch. Edge network with Nigerian PoPs via Cloudflare partnership matters for Lagos audience latency. Free tier covers a hype page's traffic. |

**Vercel vs Netlify:**
Use Vercel. Both are excellent for static sites. Vercel's edge network has broader African CDN presence. Vercel's build pipeline has better Vite support out of the box. Netlify Forms is the only advantage Netlify offers here, and Formspree eliminates that advantage.

### Asset Pipeline

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `@react-three/drei` useGLTF | — | Load 3D model assets (GLTF/GLB) | Suspense-compatible loader with caching. When real interior models are ready, drop in GLB files. |
| `vite-plugin-compression` | ^0.5.x | Brotli/gzip compression of JS bundles | Three.js bundles are large; Brotli reduces ~40% vs gzip. Critical for mobile load time. |
| Sharp (Vite image optimization) | — | WebP conversion of placeholder images | Unsplash source images should be served as WebP. Use `vite-imagetools` for import-time optimization. |
| `vite-imagetools` | ^7.x | Image format optimization at build time | Converts placeholder images to WebP/AVIF, generates responsive srcsets |

---

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| 3D approach | react-three-fiber | Vanilla Three.js | Vanilla requires separate React UI tree, manual cleanup, no Suspense for assets. r3f's overhead is negligible for this use case. |
| 3D approach | react-three-fiber | Spline | Spline embeds are 3-5x larger file size, no custom shader control, vendor-locked. Jardin needs bespoke aesthetics, not a Spline template. |
| 3D approach | react-three-fiber | Babylon.js | Smaller ecosystem for creative web work, less community momentum in 2025/2026, fewer luxury site examples. |
| Scroll | Lenis | Locomotive Scroll | Locomotive v5 is built on Lenis; adds complexity with no benefit. Fixed canvas conflicts. |
| Scroll | Lenis | ScrollMagic | Abandoned / unmaintained. Do not use. |
| Animation | GSAP + Framer Motion | GSAP only | Framer Motion handles React mount/unmount animations more ergonomically than GSAP for overlay/modal states. |
| Animation | GSAP + Framer Motion | Framer Motion only | Framer Motion's scroll animation (useScroll) is less powerful than GSAP ScrollTrigger for complex timeline-based camera movement. |
| Styling | Tailwind CSS v3 | Tailwind CSS v4 | v4 is production-ready but has breaking config changes; v3 safer for tight deadline. |
| Styling | Tailwind CSS v3 | Styled Components | Runtime CSS-in-JS adds render overhead; conflicts with React 19 concurrent mode patterns. |
| Styling | Tailwind CSS v3 | CSS Modules | More file overhead, slower to iterate on layout during design phase. |
| Email | Formspree | Netlify Forms | Not available outside Netlify deployment. |
| Email | Formspree | EmailJS | Exposes API credentials in client bundle. |
| Build | Vite | Create React App | CRA is deprecated. Do not use. |
| Build | Vite | Next.js | SSR/SSG overhead is unnecessary for a single-page hype site. Next.js adds complexity (App Router, RSC) that provides zero value here. |
| Deploy | Vercel | Netlify | Vercel has better African CDN presence; better Vite support. |
| Deploy | Vercel | GitHub Pages | No CDN optimization, no preview URLs, limited headers control. |

---

## Mobile Performance Strategy

This is the highest-risk area for this project. Three.js on mobile can destroy performance if not handled deliberately.

### Device Tier Detection

Implement a device capability check at initialization:

```typescript
// src/lib/device-tier.ts
export type DeviceTier = 'high' | 'medium' | 'low';

export function getDeviceTier(): DeviceTier {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');

  if (!gl) return 'low';

  const renderer = gl.getParameter(gl.RENDERER) as string;
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency ?? 2;

  if (isMobile && cores <= 4) return 'low';
  if (isMobile && cores <= 6) return 'medium';
  return 'high';
}
```

### Three.js Renderer Settings by Tier

```typescript
// In Canvas component (react-three-fiber)
<Canvas
  dpr={tier === 'high' ? [1, 2] : [1, 1]}   // Limit pixel ratio on low-end
  performance={{ min: 0.5 }}                  // r3f adaptive performance
  gl={{
    antialias: tier === 'high',
    powerPreference: 'high-performance',
    alpha: false,                              // Opaque canvas = faster composite
  }}
>
```

### What to Cut Per Tier

| Feature | High Tier | Medium Tier | Low Tier |
|---------|-----------|-------------|----------|
| Postprocessing (Bloom, DOF) | Full | Bloom only | Disabled |
| Particle systems | Full density | 50% density | Disabled |
| Shadow maps | PCFSoft | Basic | Disabled |
| Environment map | PMREM (high res) | PMREM (low res) | Flat lighting |
| Geometry complexity | High poly | Medium poly | Low poly |
| Antialiasing | MSAA | FXAA | None |
| Texture resolution | 2048px | 1024px | 512px |

### Static Fallback (Critical)

For devices where WebGL is unavailable or the browser is very old:

```typescript
function SceneFallback() {
  return (
    <div className="relative h-screen bg-[#0a0a0a] flex items-center justify-center">
      <img
        src="/placeholder/hero-fallback.webp"
        alt="Jardin Lagos"
        className="absolute inset-0 w-full h-full object-cover opacity-60"
      />
      {/* CTA and headline still fully functional */}
    </div>
  );
}
```

Use React's `<Suspense>` and an error boundary around the `<Canvas>` component to catch WebGL failures gracefully.

### Bundle Size Targets

| Bundle | Target | Strategy |
|--------|--------|---------|
| Initial JS (HTML parse-blocking) | < 80KB | Code-split 3D scene, lazy load Canvas |
| Three.js chunk | < 350KB (gzipped) | Tree-shake unused Three.js modules; avoid `import * as THREE` |
| Full page JS | < 800KB gzipped | Acceptable for immersive experience; disclose in lighthouse notes |
| Hero LCP image | < 200KB | WebP, responsive sizes |

### Lazy Load the Canvas

The 3D canvas is the heaviest asset. Do not block initial render:

```typescript
const Scene = React.lazy(() => import('./components/Scene'));

function Hero() {
  return (
    <Suspense fallback={<HeroPlaceholder />}>
      <Scene />
    </Suspense>
  );
}
```

This lets the text headline, form, and CTA render immediately while the 3D scene hydrates.

### Network Considerations for Lagos Audience

Victoria Island, Lagos has 4G/LTE coverage but variable speeds (10-30 Mbps typical; slower during peak hours). The site must be fast on 4G, not just fibre:

- Serve assets from Vercel's CDN edge (closest PoP: Johannesburg or London)
- All images as WebP with `loading="lazy"` except hero
- GLTF/GLB models: compress with Draco compression (`@react-three/drei` supports this natively with `useGLTF`)
- Progressive enhancement: page is usable before 3D loads

---

## Installation

```bash
# Scaffold with Vite
npm create vite@latest jardin-lagos -- --template react-ts

# Core 3D stack
npm install three @react-three/fiber @react-three/drei @react-three/postprocessing

# Animation
npm install gsap @gsap/react framer-motion

# Smooth scroll
npm install @studio-freight/lenis
# Note: package may also be at 'lenis' — verify: npm info lenis

# Styling
npm install -D tailwindcss@^3.4 postcss autoprefixer
npx tailwindcss init -p

# Vite plugins
npm install -D vite-plugin-glsl vite-imagetools vite-plugin-compression

# Types
npm install -D @types/three
```

```bash
# package.json scripts
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext ts,tsx"
  }
}
```

---

## Expected Package Versions (as of Aug 2025 — verify before install)

| Package | Last Known Version | Notes |
|---------|-------------------|-------|
| `three` | ~0.167-0.169 | Check `npm info three version` — updates monthly |
| `@react-three/fiber` | ~8.17 | Peer dep: three >= 0.155 |
| `@react-three/drei` | ~9.109 | Peer dep: @react-three/fiber >= 8 |
| `@react-three/postprocessing` | ~2.16 | Based on pmndrs/postprocessing |
| `react` | ~19.0 | React 19 stable since late 2024 |
| `gsap` | ~3.12 | ScrollTrigger included in gsap package |
| `@gsap/react` | ~2.1 | — |
| `framer-motion` | ~11.x | — |
| `lenis` | ~1.1 | Was `@studio-freight/lenis`; migrated to `lenis` npm scope |
| `vite` | ~6.x | — |
| `tailwindcss` | ~3.4.x | v4 available but use v3 for stability |
| `typescript` | ~5.5+ | — |

**IMPORTANT:** This project was researched with training data through August 2025 (current date: March 2026). Package versions may have advanced. Run `npm info <package> version` for each package before committing to versions. The architecture recommendations remain valid regardless of minor version bumps.

---

## Sources

- Training data: Three.js, react-three-fiber, GSAP, Lenis official documentation (through Aug 2025)
- Pmndrs ecosystem (react-three-fiber, drei, postprocessing) GitHub activity patterns
- GSAP ScrollTrigger + Lenis integration patterns (Studio Freight documentation)
- Creative web community patterns: Awwwards, Codrops luxury/immersive site techniques
- Confidence: MEDIUM — architecture and library selection HIGH confidence; exact version numbers LOW confidence (verify against npm registry before installing)
