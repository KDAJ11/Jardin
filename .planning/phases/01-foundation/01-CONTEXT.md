# Phase 1: Foundation - Context

**Gathered:** 2026-03-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish the complete project scaffold and core experiential infrastructure:
- Vite + React + TypeScript project setup with Tailwind CSS
- Single `<Canvas>` architecture (react-three-fiber), fixed behind HTML overlay
- GPU tier detection (detect-gpu) determining experience tier before first frame
- Lenis smooth scroll initialization
- Cinematic preloader (wordmark reveal before page content)
- Custom cursor (desktop only)
- Mobile/low-end CSS fallback infrastructure
- Global design tokens (color, typography, spacing) that all later phases inherit

This phase produces NO 3D scene content — just the infrastructure that 3D content will live inside.

</domain>

<decisions>
## Implementation Decisions

### Color Palette (Claude's Discretion)

Deep, nature-anchored luxury palette referencing the Jardin (garden) concept and Nobu/Cipriani aesthetic:

```
--color-void:       #0a0d0a   /* near-black with green undertone — canvas background */
--color-deep:       #111811   /* dark surface */
--color-forest:     #1c2e1e   /* rich forest green — primary brand color */
--color-sage:       #3d5c41   /* mid-tone green — secondary accent */
--color-gold:       #c9a96e   /* warm muted gold — highlight/CTA accent */
--color-ivory:      #f2ede4   /* warm cream/ivory — primary text on dark */
--color-stone:      #9e9b94   /* warm grey — secondary text */
```

Rationale: Nobu/Cipriani use near-black backgrounds with restrained warm accents. The forest/sage greens honor the "Jardin" (garden) name without being obvious. Gold is reserved for CTAs and key moments only — not decorative.

### Typography (Claude's Discretion)

**Display (headlines):** Cormorant Garamond — available via Google Fonts, genuine luxury serif, editorial quality. Weights: 300 (Light), 400 (Regular), 600 (SemiBold). Used for all headline text.

**Body / UI:** Inter — clean, legible, professional. Weights: 300, 400. Used for body copy, labels, form fields.

**Special letterforms:** The "JARDIN" wordmark in the preloader should be set in Cormorant Garamond Light (300), tracking: 0.4em, all caps. This is the first brand moment.

**Type scale (CSS custom properties):**
```
--type-display:   clamp(3.5rem, 8vw, 7rem)    /* hero headlines */
--type-title:     clamp(2rem, 4vw, 3.5rem)     /* section titles */
--type-heading:   clamp(1.25rem, 2vw, 1.75rem) /* sub-headings */
--type-body:      clamp(0.9rem, 1.2vw, 1rem)   /* body copy */
--type-label:     0.75rem                        /* caps labels, nav */
```

### Preloader (Claude's Discretion)

- **Background:** `--color-void` (#0a0d0a)
- **Wordmark:** "JARDIN" — Cormorant Garamond Light, all caps, wide tracking (0.4em)
- **Animation:** SVG letter paths draw in sequentially from left to right (stroke-dashoffset animation), then fill to ivory. Approx 1.8s total.
- **Sub-text:** "Victoria Island · Lagos" fades in below the wordmark at 80% opacity, 0.6em tracking, after wordmark completes. Delay: 0.2s.
- **Transition out:** Entire preloader fades to opacity 0 over 600ms, then unmounts. Page content fades in simultaneously.
- **Total duration:** ~2.8s from load to content visible
- **No progress bar** — clean, confident, unhurried
- **Fallback:** If assets load faster than preloader plays, wait for animation to finish regardless

### Custom Cursor (Claude's Discretion)

- **Shape:** 16px circle (ring, not filled dot) — 1px border in `--color-ivory` at 60% opacity
- **Inner dot:** 4px filled dot, `--color-gold`
- **Hover state:** Ring expands to 40px, opacity to 100%, border color shifts to `--color-gold`. Inner dot disappears. Transition: 200ms ease.
- **Click state:** Ring compresses to 10px for 100ms, then returns
- **Blend mode:** `mix-blend-mode: difference` — inverts against both dark and light backgrounds
- **Desktop only:** Hidden on `pointer: coarse` (touch) devices
- **Custom CSS:** `cursor: none` on `html` element for desktop

### GPU Tier Detection (Claude's Discretion)

- **Library:** `@pmndrs/detect-gpu`
- **Tier thresholds:**
  - Tier 2+ → Full experience (WebGL canvas, particles, postprocessing enabled)
  - Tier 1 → Reduced experience (WebGL canvas, NO particles, NO postprocessing)
  - Tier 0 OR WebGL unavailable → Static CSS fallback (no canvas at all)
- **Detection timing:** Run synchronously before React tree mounts; store result in Zustand global store
- **DPR cap:** `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))` on all tiers
- **Exposed globally:** `useExperienceTier()` hook returns `'full' | 'reduced' | 'static'`

### Mobile / Low-End CSS Fallback (Claude's Discretion)

- **Trigger:** Tier 0 OR `prefers-reduced-motion: reduce` OR WebGL context unavailable
- **Background:** CSS gradient — `linear-gradient(160deg, #1c2e1e 0%, #0a0d0a 60%, #111811 100%)`
- **Animation:** Single slow-moving radial gradient light drift — pure CSS, `@keyframes`, 8s infinite alternate. Subtle enough to feel intentional, gentle enough for reduced-motion compliance (can be `paused` via media query)
- **Content:** Centered "JARDIN" wordmark + tagline static text — same fonts as main page
- **This is NOT a broken state** — it should look like a deliberate design choice

### Lenis Smooth Scroll (Claude's Discretion)

- **Package:** `lenis` (verify current npm scope in March 2026)
- **Config:** `lerp: 0.08` (slightly slower than default for luxury feel), `duration: 1.2`, `easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))`
- **Integration:** Initialized in root layout, RAF loop driven by r3f's `useFrame` (not a separate RAF) — standard pmndrs pattern to avoid double RAF loops
- **Zustand store:** Lenis scroll progress (0–1) and scroll Y stored via `lenis.on('scroll', ...)` → `store.getState().setScroll(...)` — no React state, no re-renders

### Canvas Architecture (Claude's Discretion)

- **Position:** `position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none`
- **HTML overlay:** `position: relative; z-index: 1` — sits above canvas in stacking context
- **Pixel ratio:** Capped at 1.5 for all tiers
- **Context loss:** `<Canvas onCreated={...} gl={{ powerPreference: 'high-performance' }}>` with `onContextLost` handler that shows static fallback
- **Disposal:** Convention established in Phase 1 — every component that adds geometry/materials/textures must return a cleanup function that calls `.dispose()`

### Asset Manifest (Claude's Discretion)

Create `src/assets/config.ts` from Day 1:
```typescript
export const ASSETS = {
  hero: { placeholder: '/placeholders/hero.jpg', aspectRatio: '16/9' },
  restaurant: { placeholder: '/placeholders/restaurant.jpg', aspectRatio: '4/3' },
  spa: { placeholder: '/placeholders/spa.jpg', aspectRatio: '4/3' },
  events: { placeholder: '/placeholders/events.jpg', aspectRatio: '4/3' },
  rooftop: { placeholder: '/placeholders/rooftop.jpg', aspectRatio: '16/9' },
}
```
Real photography slots in by updating this file only — no hunt for hardcoded URLs.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — greenfield project

### Established Patterns
- None — Phase 1 establishes all patterns for subsequent phases

### Integration Points
- All later phases import from `src/store/scroll.ts` (Zustand scroll store)
- All later phases consume `useExperienceTier()` hook to conditionally render content
- All later phases import design tokens from `src/styles/tokens.css` or `tailwind.config.ts`
- Canvas mounted in `src/components/Scene/SceneRoot.tsx` — all 3D content added here in Phase 2+

</code_context>

<specifics>
## Specific Ideas

- Wordmark is "JARDIN" in wide-tracked Cormorant Garamond Light — not a logomark, just the name in type
- Subline "Victoria Island · Lagos" uses a centered dot (·) as the separator, not a dash
- The preloader letter-by-letter draw animation should feel like ink flowing, not digital typing
- Gold (#c9a96e) is used sparingly — cursor dot, CTA button, and accent moments only. Not decorative fill.
- The forest green is the soul of the palette; near-black is the canvas
- No grain texture in Phase 1 (deferred to v2)

</specifics>

<deferred>
## Deferred Ideas

- Grain/film texture overlay — noted for v2, not Phase 1 scope
- Ambient sound design — requires audio asset, not yet in scope
- OG image / social share card — Phase 5 or post-launch

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-03-02*
