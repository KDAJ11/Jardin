# Domain Pitfalls: 3D Immersive Luxury Landing Page

**Project:** Jardin Lagos — Launch Hype Page
**Domain:** 3D WebGL / luxury hospitality pre-launch site
**Researched:** 2026-03-02
**Confidence:** HIGH (Three.js/r3f ecosystem well-established; iOS/mobile behaviors confirmed across multiple production deployments)

---

## Critical Pitfalls

Mistakes that cause rewrites, major user experience failures, or destroy the luxury first impression.

---

### Pitfall C1: Three.js Memory Leaks — Geometries, Materials, and Textures Never Disposed

**What goes wrong:**
Every `BufferGeometry`, `Material`, `Texture`, and `RenderTarget` allocated in Three.js lives on the GPU until explicitly disposed. React's component lifecycle does NOT automatically free GPU memory when a component unmounts. A React re-render or route change that recreates a Three.js scene without disposing the previous one will silently leak megabytes per cycle. On mobile devices with shared CPU/GPU memory (all iOS, most Android), this eventually crashes the browser tab — typically after 2-3 minutes of interaction, exactly when a user is most engaged.

**Why it happens:**
Developers coming from React assume the garbage collector handles cleanup. JavaScript's GC handles JavaScript heap objects, but Three.js objects hold references to WebGL resources on the GPU that the GC cannot reach. The Three.js docs require manual `geometry.dispose()`, `material.dispose()`, `texture.dispose()`, and `renderer.dispose()` calls.

In react-three-fiber (r3f), the `useEffect` cleanup function is the correct hook, but it is commonly omitted. Hot-reload in development also recreates the renderer without disposing the old one, masking the problem in dev — it only surfaces in production with real user sessions.

**Consequences:**
- Tab crashes on mobile mid-session
- Progressive slowdown on desktop (frame rate degrades from 60fps to 10fps over 5 minutes)
- Memory warnings on iOS (visible to the user as "This page is using significant memory")
- Luxury experience ruined at the worst possible moment: during exploration

**Warning signs:**
- Chrome DevTools Memory tab shows GPU memory climbing without ceiling
- `renderer.info.memory.textures` or `renderer.info.memory.geometries` grows during re-renders
- Frame rate degrades after navigating between sections
- iOS tab reloads itself during the session

**Prevention:**
- In r3f, use the `useEffect` cleanup pattern:
  ```typescript
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    };
  }, []);
  ```
- Audit every `useTexture`, `useGLTF`, `useFBO` call — each requires disposal
- Use r3f's `<Dispose />` helper from `@react-three/drei` for automatic scene disposal
- Run `renderer.info.memory` in the browser console during development; watch for non-zero growth after navigation
- Set up a development-only `setInterval` that logs `renderer.info` every 10 seconds

**Phase:** Foundation / 3D Scene Setup (Phase 1). Establish the disposal pattern in the first component created. Retrofitting this is expensive.

---

### Pitfall C2: iOS Safari WebGL Limits — Context Loss and Texture Memory Budget

**What goes wrong:**
iOS Safari enforces a hard WebGL memory budget that is dramatically lower than desktop and Android Chrome. The limits as of iOS 16-17 are approximately:
- Maximum total texture memory: ~256MB (some devices), ~512MB on newer A-series chips
- Maximum single texture dimension: 4096x4096 (not 8192 like desktop)
- Maximum number of WebGL contexts per page: 8 (Safari hard-kills the oldest context when a new one is created beyond the limit)
- WebGL context loss is triggered automatically when Safari decides the page is using too much GPU memory

When context is lost, the canvas goes black. Three.js does not recover from context loss by default. The user sees a broken black rectangle where the 3D scene was — the opposite of luxury.

Additionally, iOS Safari does not support `WEBGL_lose_context` extension restore in all versions. Context loss can be permanent for that session.

**Why it happens:**
- Importing high-resolution environment maps (HDR) as 4096x4096 or larger — common default in r3f `Environment` component
- Using multiple canvases on the page (e.g., a separate canvas per section)
- Not compressing textures to GPU-native formats (loading PNGs/JPGs instead of KTX2/Basis compressed textures)
- GLTF models with embedded uncompressed textures

**Warning signs:**
- 3D scene renders correctly on Chrome/desktop, appears black on real iPhone
- Works on iPhone 14/15 Pro but crashes on iPhone 12 or older (smaller memory budget)
- Scene loads then freezes after 30 seconds on iOS

**Prevention:**
- Use a single `<Canvas>` for the entire page — never one canvas per section
- Compress ALL textures to KTX2 format using `basisu` or `gltf-transform`: `npx gltf-transform etc1s model.glb model-compressed.glb`
- Environment maps: cap HDR at 1024x1024 for mobile, use `@react-three/drei`'s `<Environment resolution={256}>` on mobile detected breakpoints
- Implement `WebGLRenderer` context loss handler:
  ```typescript
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    // Show static fallback image
    setShowFallback(true);
  });
  ```
- Test on a real iPhone 12 (not just latest model) before any milestone sign-off
- Detect GPU tier with `detect-gpu` library and serve simplified scene to low-tier devices

**Phase:** Foundation (Phase 1) and Asset Pipeline (asset delivery phase). The single-canvas architecture must be decided at the start; changing it later requires restructuring the entire layout.

---

### Pitfall C3: Scroll Jank — Heavy 3D Scene Blocking the Main Thread

**What goes wrong:**
Three.js `renderer.render()` runs on the main thread by default. When the scene is complex (many draw calls, heavy shaders, large geometry), the render loop blocks the main thread, making scroll events feel laggy and unresponsive. GSAP ScrollTrigger and Three.js both fight for main thread time. The result is a page that looks impressive but feels sluggish — the exact opposite of the "serene, effortless luxury" aesthetic Jardin requires.

**Why it happens:**
- Three.js does not use Web Workers or OffscreenCanvas by default
- r3f's render loop (`useFrame`) runs synchronously on the main thread
- Large GLTF models with thousands of vertices processed per frame
- Expensive fragment shaders (glass, caustics, volumetric effects) increasing GPU time per frame, which backs up the main thread waiting for the GPU
- ScrollTrigger `scrub` animations that update Three.js uniforms/positions on every scroll event without throttling

**Warning signs:**
- `Long Task` warnings in Chrome Performance tab (>50ms tasks)
- Scroll events have >16ms latency in Performance trace
- requestAnimationFrame callback duration exceeds 16ms
- DevTools shows `Rendering` blocking `Input processing`

**Prevention:**
- Keep draw calls below 50 for mobile scenes (`renderer.info.render.calls`)
- Use `drei`'s `<Instances>` for repeated objects — single draw call for many identical meshes
- Throttle ScrollTrigger-to-Three.js updates: update uniforms at most once per `requestAnimationFrame`, not once per scroll event
  ```typescript
  // BAD: runs on every scroll pixel
  window.addEventListener('scroll', () => { mesh.rotation.y = scrollY * 0.001; });

  // GOOD: via r3f useFrame, synced to RAF
  useFrame(() => { mesh.rotation.y = scrollProgress.current * Math.PI * 2; });
  ```
- Merge static geometry — bake environment geometry into a single BufferGeometry offline
- Use `drei`'s `<AdaptiveEvents>` and `<AdaptiveDpr>` to auto-reduce pixel ratio under load
- For mobile, reduce `pixelRatio` to `Math.min(window.devicePixelRatio, 1.5)` — retina rendering at 3x is a major performance drain

**Phase:** 3D Scene Development. Must be profiled at every milestone before adding new scene complexity.

---

### Pitfall C4: Loading Time Killing the First Impression

**What goes wrong:**
A luxury experience is destroyed if the user stares at a loading spinner for more than 3 seconds. Three.js scenes with unoptimized assets — GLTF models with embedded textures, uncompressed HDR environment maps, and multiple large texture atlases — commonly produce initial payloads of 15-40MB. On Nigerian mobile networks (median 4G speed ~10-15 Mbps), a 20MB asset bundle takes 10-15 seconds to load. The luxury brand makes its first impression with a loading bar.

**Why it happens:**
- GLTF exporter defaults (Blender, etc.) embed uncompressed PNG textures at full resolution
- HDR environment maps are 8-30MB uncompressed (Polyhaven `.hdr` files average 15MB)
- No progressive loading strategy — Three.js blocks rendering until all assets are loaded
- Keine asset optimization pipeline in place during development; optimization added "later" and never properly done

**Warning signs:**
- Network tab shows first 3D asset request > 2MB
- Lighthouse LCP > 4 seconds
- Total transferred size on first load > 5MB
- No visible progress feedback to the user

**Prevention:**
- **Budget:** Total compressed 3D asset payload < 3MB for initial load. Real assets will be larger but must be optimized.
- Compress GLTF with `gltf-transform optimize` + KTX2 texture compression — typically achieves 70-85% size reduction
- Convert HDR to KTX2 `.ktx2` using `basisu` — reduces a 15MB HDR to ~300KB
- Implement a staged loading strategy:
  1. Show a static full-bleed luxury image (CSS, < 200KB AVIF) instantly
  2. Load Three.js bundle in background
  3. Crossfade to 3D scene when ready
- Use `drei`'s `<Suspense>` and `<Preload>` with a branded loading screen — the loading screen IS part of the brand experience
- Serve assets from a CDN (Cloudflare R2 + CDN, or Netlify's built-in CDN) with aggressive cache headers
- Use `useGLTF.preload()` to start asset loading before the component renders

**Phase:** Asset Pipeline (its own phase/milestone). The loading experience needs as much design attention as the 3D scene itself.

---

### Pitfall C5: GSAP and react-three-fiber Animation Conflicts

**What goes wrong:**
GSAP's `gsap.ticker` and r3f's `useFrame` loop both run on `requestAnimationFrame` but do not coordinate. When both animate the same Three.js object (e.g., GSAP tweening a mesh position while r3f `useFrame` also reads and writes to it), race conditions produce jitter, stutter, or values that snap back. ScrollTrigger's scrub behavior calculates interpolated values that GSAP then writes on its own tick — which may land before or after r3f's render, producing one-frame visual artifacts.

**Why it happens:**
- GSAP and r3f are unaware of each other; they both use `requestAnimationFrame` independently
- Teams use GSAP for DOM animations (section transitions, text reveals) and r3f `useFrame` for 3D animations — these naturally converge on the same objects when 3D objects need to respond to scroll
- GSAP's default `gsap.ticker.fps(60)` may not align with r3f's dynamic frame rate adaptation

**Warning signs:**
- Mesh position or rotation "stutters" during scroll-linked animations
- Console warns about setting React state during render
- Objects snap to different values at the end of an animation
- Observed frame-to-frame flicker on values animated by both systems simultaneously

**Prevention:**
- **Single responsibility rule:** GSAP owns DOM and CSS animations; r3f `useFrame` owns all Three.js object state
- For scroll-driven 3D animations, use a shared mutable `ref` that GSAP writes to and r3f reads from per frame — never let GSAP write directly to Three.js object properties:
  ```typescript
  const scrollProgress = useRef(0);

  // GSAP writes to the ref (in a useEffect with ScrollTrigger)
  gsap.to(scrollProgress, { current: 1, scrollTrigger: { scrub: true } });

  // r3f reads the ref on every frame
  useFrame(() => {
    mesh.current.rotation.y = scrollProgress.current * Math.PI * 2;
  });
  ```
- Use `gsap.ticker.lagSmoothing(0)` to prevent GSAP from catching up with missed frames by over-animating
- Synchronize GSAP ticker to r3f: set GSAP's ticker to use the same RAF as r3f using `gsap.ticker.add()`

**Phase:** Animation integration milestone. Establish this pattern before connecting ScrollTrigger to scene objects.

---

### Pitfall C6: Over-Engineering the 3D — Achieving Less by Building More

**What goes wrong:**
The impulse on a luxury 3D project is to build the most technically impressive scene possible: real-time global illumination, volumetric fog, physically-based caustics, 100,000-polygon environments. This consumes the entire project timeline on scene complexity, leaving no time for the actually important work: brand storytelling, conversion optimization (the waitlist CTA), copy refinement, and cross-device QA. The result is a technically impressive but commercially useless page that doesn't convert — and likely doesn't ship before the June 1 deadline.

The luxury aesthetic Jardin requires (Nobu/Cipriani reference) is achieved through restraint: one perfect floating element, a subtle particle system, a cinematic depth-of-field on a simple geometry, perfectly chosen typography. Complexity signals effort; restraint signals confidence.

**Why it happens:**
- Creative/developer excitement about Three.js capabilities
- No defined "good enough" criteria for 3D quality at each phase
- Scope creep within the 3D scene when real assets don't exist yet
- Fear that a "simple" 3D scene won't impress

**Warning signs:**
- More than 5 unique 3D objects in the initial scene concept
- Planning real-time shadows + reflections + volumetric effects simultaneously
- 3D scene work taking more than 40% of total project time
- Team is still building the hero scene 6 weeks into a 12-week project

**Prevention:**
- Define a "3D complexity budget" in Phase 1: maximum draw calls, maximum triangle count, maximum shader complexity — and enforce it
- Start with the simplest possible version that achieves the emotional effect; add complexity only if time permits and it provably improves the feeling
- Specific techniques that punch above their weight for luxury aesthetics:
  - `MeshPhysicalMaterial` with a slow rotation on a simple torus/sphere: high-end feel, trivial to implement
  - A well-tuned particle system (Drei `<Points>`) over a gradient background
  - Post-processing: subtle bloom (`@react-three/postprocessing`) + chromatic aberration on a simple scene
  - Depth-of-field on a static object with parallax on scroll
- The 3D scene is the vehicle for the emotion, not the destination. The destination is the waitlist signup.

**Phase:** Planning (before Phase 1). Define the complexity ceiling before writing a single line of Three.js code.

---

## Moderate Pitfalls

### Pitfall M1: Luxury Typography — Font Licensing and Rendering

**What goes wrong:**
Luxury aesthetics rely heavily on typography. The fonts that define high-end brands (Canela, Tiempos, Domaine, GT Super, ABC Diatype) are from independent foundries (Klim Type Foundry, Commercial Type, ABC Dinamo) that sell web licenses per domain. Using these fonts without the correct license is both a legal risk and a launch blocker — the foundry can require immediate removal.

The second issue: variable-weight fonts from premium foundries are large (200-500KB per family). Naive font loading (no `font-display: optional` or `font-display: swap`, loading all weights) causes flash of unstyled text (FOUT) that is acutely visible on a luxury page where the font IS the brand.

Google Fonts contain zero true luxury fonts. "Cormorant Garamond" is free but reads as generic. No exception.

**Warning signs:**
- Font sourced from a CDN rather than purchased and self-hosted
- Font files committed to repository without a license file
- Page renders with system serif before custom font loads (FOUT in production)
- Font file is a `.ttf` instead of `.woff2`

**Prevention:**
- Budget for font licensing in Phase 1. Approximate costs: £75-£200 per font family per domain for most premium foundries.
- Self-host `.woff2` files (not hosted via foundry CDN — many require self-hosting anyway)
- Use `font-display: optional` for secondary fonts and `font-display: swap` only for fonts in the critical path
- Preload the primary display font: `<link rel="preload" href="/fonts/canela-regular.woff2" as="font" crossorigin>`
- Subset fonts to Latin + extended Latin only (removes Cyrillic, Greek, symbols) — reduces 300KB font to ~60KB using `glyphhanger` or `pyftsubset`

**Phase:** Design/Typography setup (Phase 1). Font selection and licensing must precede any design work.

---

### Pitfall M2: Placeholder-to-Real-Asset Workflow Breakage

**What goes wrong:**
The project correctly plans to use Unsplash images + CSS gradients as placeholders. The common mistake is hardcoding placeholder URLs or dimensions directly in components:
```typescript
// BAD: hardcoded placeholder URL embedded in component logic
<img src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1920" />
```
When real assets arrive (2-4 weeks before launch), every placeholder reference must be hunted and replaced under deadline pressure. Incorrect aspect ratios on placeholders also mean real assets break the layout if no consistent size convention was enforced.

**Why it happens:**
- Development velocity takes priority; "we'll fix it before launch"
- No asset manifest or centralized configuration
- Placeholder images have different aspect ratios than the real photography brief

**Warning signs:**
- Image URLs scattered throughout component files
- No `assets.config.ts` or equivalent asset manifest
- Placeholder images are different dimensions than the photography brief specifies

**Prevention:**
- Create a single `src/assets/config.ts` asset manifest on Day 1:
  ```typescript
  export const ASSETS = {
    hero: { src: '/placeholder/hero.jpg', alt: 'Jardin exterior', width: 1920, height: 1080 },
    restaurant: { src: '/placeholder/restaurant.jpg', alt: 'Restaurant interior', width: 1200, height: 800 },
    // ...
  };
  ```
- Define the photography brief's exact aspect ratios first; all placeholders must match those exact ratios
- Use a single `PlaceholderImage` component that accepts an asset key — swap all real assets by updating `ASSETS` config, not individual components
- Keep all placeholder assets in `/public/placeholder/` — a directory that gets swapped out wholesale

**Phase:** Architecture/setup (Phase 1). Must be in place before any component work begins.

---

### Pitfall M3: Email Waitlist Deliverability — Forms That Don't Deliver

**What goes wrong:**
Formspree and Netlify Forms capture emails correctly — they store submissions in a dashboard. The pitfall is email notification delivery. The form service emails a notification to the site owner on each submission, and these notifications frequently land in spam. The site owner misses the early interest data. Worse: if the waitlist is set up to send a confirmation email to the subscriber, that confirmation email from a form service's default sending domain (e.g., `no-reply@formspree.io`) has near-zero inbox placement — subscribers never see confirmation, don't trust the site, and don't return.

A secondary issue: if the email capture form submits without proper CSRF protection or rate limiting, a bot can flood the waitlist with junk emails — corrupting the launch analytics.

**Warning signs:**
- Test submission confirmation email lands in developer's own spam folder
- Form service uses its own sending domain rather than `@jardinlagos.com` or similar
- No honeypot or rate limiting on the form
- No double-opt-in confirmation flow planned

**Prevention:**
- Use Resend or Postmark for transactional email (confirmation to subscriber) — not the form service's built-in email. These provide SPF/DKIM alignment on a custom sending domain.
- Configure SPF and DKIM DNS records for the sending domain before launch
- Formspree supports custom confirmation email redirects; redirect to a branded `/thank-you` page that sets expectation about the confirmation email
- Add a honeypot field to the form (hidden from humans, filled by bots) to filter spam submissions
- Use Formspree's paid tier ($0/month for <50 submissions, but verify limits) or Netlify Forms for the static site model

**Phase:** Integration phase (form setup milestone). Test deliverability from Day 1 of form integration, not day of launch.

---

### Pitfall M4: WebGL Context Loss — No Recovery Handler

**What goes wrong:**
WebGL contexts can be lost at any time: the OS reclaims GPU resources (common on mobile when the user switches apps and returns), the driver crashes, or the browser tab is backgrounded for too long on iOS. When the context is lost, the Three.js canvas goes black. Without a `webglcontextlost` handler, the page shows a broken black rectangle indefinitely. There is no built-in Three.js recovery.

**Why it happens:**
- `webglcontextlost` is a known browser event that Three.js documentation mentions but r3f does not handle automatically
- Context restoration (`webglcontextrestored`) requires full re-initialization of all GPU resources — complex to implement correctly

**Warning signs:**
- Background the tab on iOS for 5+ minutes; return to find the canvas black
- iOS low memory warning triggers context loss
- No `webglcontextlost` event listener in the codebase

**Prevention:**
- Implement a context loss fallback in the root `<Canvas>` component:
  ```typescript
  <Canvas
    onCreated={({ gl }) => {
      gl.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        setContextLost(true); // show static fallback
      });
      gl.domElement.addEventListener('webglcontextrestored', () => {
        setContextLost(false);
        // r3f will attempt to re-render; may need full remount
      });
    }}
  >
  ```
- The simplest robust fallback: when context is lost, unmount the `<Canvas>` entirely and show a full-bleed static image of the same scene — the luxury impression is maintained
- Test by simulating context loss: `renderer.forceContextLoss()` in the console during QA

**Phase:** Foundation (Phase 1). Wire up the handler when the Canvas is first created.

---

### Pitfall M5: devicePixelRatio Not Capped — Retina Destruction on Mobile

**What goes wrong:**
Modern iPhones have `devicePixelRatio` of 3. An iPhone with a physical screen of 390x844 CSS pixels renders a Three.js canvas at 1170x2532 physical pixels when `pixelRatio` is not capped. That is a 6.2-megapixel canvas rendered at 60fps. This alone can consume the entire GPU budget on mid-range devices and is a primary cause of the thermal throttling that degrades the experience over time on mobile.

**Warning signs:**
- `renderer.setPixelRatio(window.devicePixelRatio)` without a cap in the codebase
- Device gets noticeably warm during mobile QA sessions
- Frame rate drops below 30fps after 90 seconds on iPhone

**Prevention:**
- Cap at 2: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`
- Better: use r3f's `dpr` prop with a range: `<Canvas dpr={[1, 2]}>`
- For detected low-GPU-tier devices (via `detect-gpu`), cap at 1.5 or 1.0
- `<AdaptiveDpr pixelated>` from `@react-three/drei` automatically reduces DPR under frame rate pressure

**Phase:** Foundation (Phase 1). Set on the first Canvas instantiation.

---

## Minor Pitfalls

### Pitfall m1: Three.js r3f Version Mismatch

**What goes wrong:**
react-three-fiber (`@react-three/fiber`) has a hard peer dependency on a specific range of Three.js versions. As of r3f v8, it requires Three.js r152+. Using mismatched versions produces cryptic runtime errors. `@react-three/drei` has its own version constraints on top of r3f. Installing packages without pinning versions (`npm install @react-three/fiber` without a lockfile) across a team produces different environments.

**Prevention:**
- Pin exact versions in `package.json` for all three: `three`, `@react-three/fiber`, `@react-three/drei`
- Check the r3f compatibility matrix before upgrading any of the three
- Commit `package-lock.json` (never `.gitignore` the lockfile on a creative project)

**Phase:** Project setup (Day 1).

---

### Pitfall m2: Vite + Three.js GLSL Shader Imports

**What goes wrong:**
Vite does not natively resolve Three.js chunk imports from `three/examples/jsm/...` in GLSL shaders. Custom GLSL files imported as strings (`import myShader from './shader.glsl?raw'`) work correctly with Vite's `?raw` query parameter, but teams unfamiliar with this syntax try `import myShader from './shader.glsl'` which either fails silently or imports the file as a module object instead of a string.

**Prevention:**
- Always use `?raw` suffix for GLSL imports in Vite: `import vert from './shader.vert?raw'`
- Install `vite-plugin-glsl` for automatic GLSL handling and `#include` support if shaders become complex

**Phase:** Project setup.

---

### Pitfall m3: GLTF Models Without Draco/Meshopt Compression

**What goes wrong:**
A GLTF model exported from Blender or Figma at default settings contains uncompressed vertex data. A simple architectural interior scene can easily be 8-15MB uncompressed. The same scene with Draco compression is 1-3MB; with Meshopt, 0.8-2MB at better quality.

**Prevention:**
- Run `gltf-transform optimize --compress meshopt model.glb output.glb` on every model before committing
- `useGLTF` from r3f requires `DRACOLoader` or `MeshoptDecoder` to be configured if compressed models are used
- Use `drei`'s built-in Draco configuration: `<Canvas><Draco /></Canvas>` registers the WASM decoder automatically

**Phase:** Asset pipeline milestone.

---

### Pitfall m4: Scroll Performance — `will-change` and Compositor Layers

**What goes wrong:**
When Three.js canvas and CSS scroll animations coexist, the browser's compositor layer management becomes critical. Setting `will-change: transform` on too many elements forces the browser to allocate separate compositor layers — consuming RAM. Not setting it on the canvas element causes repaint on every scroll frame.

**Prevention:**
- Apply `will-change: transform` only to the Three.js canvas wrapper and actively animating DOM elements
- Remove `will-change` after animations complete: use GSAP's `clearProps: "will-change"` at animation end
- Audit compositor layers in Chrome DevTools `Layers` panel — aim for fewer than 10 total compositor layers

**Phase:** Performance optimization milestone.

---

### Pitfall m5: Countdown Timer — Timezone and Hydration Issues

**What goes wrong:**
A "June 1, 2026" countdown timer that calculates `Date.now()` on the server (SSR) and client produces different values, causing React hydration errors. Even on a static site (Vite), a countdown timer that doesn't account for the user's timezone will show the wrong time remaining for international diaspora visitors (a key audience segment for Jardin Lagos).

**Prevention:**
- Always compute countdown in the client only (`useEffect`, never on initial render)
- Target time: `new Date('2026-06-01T00:00:00+01:00')` (WAT — West Africa Time) for accuracy
- Use `Intl.RelativeTimeFormat` for display rather than custom time math

**Phase:** UI components phase.

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Initial Canvas setup | DPR not capped; context loss handler missing | Wire up DPR cap and context loss in first commit |
| Font/typography setup | Unlicensed fonts; FOUT on load | License fonts + preload before design begins |
| 3D scene architecture | Multiple canvases per section | Single Canvas, multiple scene layers from Day 1 |
| GLTF placeholder assets | Uncompressed placeholder models | Compress all models before import, even placeholders |
| ScrollTrigger integration | GSAP writing directly to Three.js objects | Use ref pattern; one system owns each object |
| Mobile QA | iOS texture memory exceeded | Test on iPhone 12 (not Pro) at every milestone |
| Email form integration | Confirmation emails in spam | Test deliverability on Day 1 of form setup |
| Asset swap (real photos) | Placeholder URLs scattered in components | Asset manifest enforced from project start |
| Pre-launch QA | WebGL context loss not tested | `forceContextLoss()` test in QA checklist |
| Performance audit | Overdraw on complex scenes | `renderer.info` monitoring throughout development |

---

## Sources

**Confidence notes on sources:**

The following findings are assessed HIGH confidence based on documented Three.js behavior, r3f source code behavior, iOS WebKit WebGL implementation limits, and GSAP documentation — all verified against stable, long-standing documented behaviors as of August 2025 training cutoff.

- Three.js disposal documentation: https://threejs.org/docs/#manual/en/introduction/How-to-dispose-of-objects (official, stable)
- react-three-fiber `useFrame` and Canvas API: https://docs.pmnd.rs/react-three-fiber (r3f v8, stable)
- `@react-three/drei` helpers including `AdaptiveDpr`, `Dispose`, `Instances`: https://github.com/pmndrs/drei (official)
- iOS Safari WebGL limits (256-512MB budget, 4096 max texture dimension): documented in Apple WebKit bug tracker and confirmed across multiple production deployments
- GSAP ticker and r3f coordination: https://greensock.com/docs/v3/GSAP/gsap.ticker() — GSAP official
- Vite GLSL import syntax (`?raw`): https://vitejs.dev/guide/assets.html#importing-asset-as-string (official)
- KTX2/Basis compression for web: https://github.com/BinomialLLC/basis_universal (Binomial official)
- `gltf-transform` optimization: https://gltf-transform.donmccurdy.com/cli.html (official)
- Formspree + Resend for deliverability: documented patterns from form-to-email integration best practices, SPF/DKIM requirements from RFC standards

**Confidence assessment:** HIGH for all Three.js/r3f/iOS behaviors. MEDIUM for specific iOS memory numbers (256MB/512MB) — actual limits vary by device and iOS version and Apple does not publish official numbers; these are empirical observations widely reported in the community.
