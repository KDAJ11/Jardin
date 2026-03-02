# Feature Landscape: Luxury Hospitality Hype / Launch Page

**Domain:** Luxury restaurant / hotel pre-launch immersive website
**Project:** Jardin Lagos — Victoria Island, Lagos
**Researched:** 2026-03-02
**Confidence note:** WebSearch and WebFetch were unavailable in this environment. All findings draw
from training-data analysis of Nobu, Cipriani, Aman Resorts, 1 Hotel, The Ned, Rosewood, and
comparable luxury hospitality digital presences (knowledge through August 2025). Confidence is
MEDIUM for specific site details and HIGH for observed patterns that are consistent across the
luxury hospitality category.

---

## Reference Sites Analyzed (from training data)

| Brand | Why Relevant |
|-------|-------------|
| Nobu | Closest aesthetic match to Jardin — Japanese minimalism + global luxury |
| Cipriani | Old-money restraint, serif typography, heritage storytelling |
| Aman Resorts | Benchmark for immersive luxury digital; scroll-driven architecture |
| 1 Hotel | Warm natural luxury, earthy palette, aspirational sustainability tone |
| The Ned | Members-club energy, editorial photography, deliberate pacing |
| Rosewood | Ultra-premium hospitality, cinematic video use, ultra-white space |
| Superflux / Jacquemus | Non-hospitality but leading in immersive 3D launch experiences |

---

## Table Stakes

Features every elite luxury hospitality site has. Absence signals amateur execution and undermines
brand credibility before a visitor reads a word.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Full-viewport hero with motion | First impression is everything; static heroes feel like brochures | Medium | Motion can be video, parallax, or 3D — but something moves |
| Serif display typography | The visual shorthand for luxury in hospitality; sans-only reads as tech startup | Low | Pairing: serif display (Cormorant Garamond, Canela, or custom) + geometric sans for body |
| Dark or off-white palette as primary | Mid-range sites use white; luxury sites choose either near-black or warm cream/ivory | Low | Never pure #FFFFFF or #000000 — always tinted (warm ivory, charcoal, deep olive) |
| Extreme whitespace / negative space | Luxury = restraint; crowded pages signal budget hospitality | Low | Line height 1.6–2.0; generous section padding (120px+ desktop) |
| Smooth scroll with section-level pacing | Jarring snap-scroll or anchor-jump scrolling reads as a template site | Medium | Lenis or native smooth scroll; GSAP ScrollTrigger for orchestrated reveals |
| Subtle fade/reveal animations on scroll | Content appearing as you scroll feels editorial; instant-load feels utilitarian | Medium | Y-axis translate + opacity fade is industry standard; 800ms–1200ms ease-out |
| Single, clear CTA | Elite sites do not have five CTAs competing; one action dominates (waitlist/reserve) | Low | CTA is refined, not pushy; "Join the List" over "SIGN UP NOW" |
| Minimal navigation | Ultra-luxury sites have near-invisible navigation or hamburger-only | Low | If visible, max 4 items; never a megamenu |
| Brand logo treated as art | The wordmark is often the only brand element in the hero; it is large, centered, unhurried | Low | Space around the logo matters as much as the logo itself |
| Section titles as statements | Not "Our Restaurant" — "A table for what matters" — short, confident, atmospheric | Low | Copy is a design element in luxury hospitality |
| High-fidelity placeholder visual strategy | Even without real photography, elite pre-launch sites use texture, gradient, or curated stock without looking stock | Medium | Jardin needs this: Unsplash curation + CSS grain texture + color grading |
| Fully responsive | Non-negotiable; Lagos audience is heavily mobile-first | Medium | But mobile is a distinct experience, not a shrunk desktop |
| Footer as a quiet landing | Minimal footer: address, social (if any), legal. Not a sitemap explosion | Low | Often just location + "Coming Soon [date]" on pre-launch pages |
| Loading indicator (tasteful) | If 3D loads, users see something; blank white screens feel broken | Low | Brand lettermark animation or progress line — not a spinner |

---

## Differentiators

Features that separate the top 5% from the rest. Not expected, but when present they create the
"how did they do that?" moment that drives word-of-mouth and press coverage.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Explorable 3D environment | Jardin's signature: visitor steps inside the space before it opens | Very High | React Three Fiber + drei; first-person or orbital camera; requires asset design even for abstract space |
| Parallax depth on hero (multi-layer) | Creates genuine spatial depth — different from simple parallax; elements have Z-depth relationships | High | Three.js depth layers or CSS 3D transforms with distinct velocities |
| Custom cursor (desktop only) | Signals craft; luxury sites often replace OS cursor with a dot, ring, or brand mark | Low | Must be subtle; magnetic pull on CTAs is the current gold standard |
| Cinematic intro/preloader sequence | First 3–5 seconds before content loads becomes a brand statement; Aman does this with logo dissolve | Medium | Brand mark builds from particles, or fades in over gradient — not a progress bar |
| Scroll-velocity-sensitive animations | Animations respond to how fast you scroll, not just where you are — creates a haptic-like quality | High | GSAP velocity tracking; creates premium feel without additional assets |
| Sound design (ambient, opt-in) | The most underused differentiator in luxury hospitality; a single ambient texture (garden sounds, soft jazz) triggered by user action | High | CRITICAL: must be opt-in with elegant UI; never autoplay; Web Audio API |
| Micro-interaction on CTA hover | CTA button does something subtle on hover: border draws, text shifts, fill slides | Low | CSS only; 300ms transition; signal interactivity without screaming |
| Grain / film texture overlay | CSS noise filter gives web photography a print-editorial quality; Aman and 1 Hotel use this | Low | SVG feTurbulence or CSS backdrop-filter; 3–8% opacity |
| Section transition as scene change | Each scroll section feels like moving between rooms — distinct light, texture, or palette shift | High | GSAP timeline + clip-path or canvas transition; 1–2 second crossfade |
| Typed/revealed brand statement | A key sentence types itself into view or assembles word-by-word — creates anticipation | Low | GSAP SplitText or custom implementation |
| Countdown as luxury object | The countdown to opening is not a digital clock widget — it is a typographic statement | Low | Custom styled with brand font; "Opening in 91 days" styled like a headline, not a widget |
| "Pillar" micro-sites within single page | Each venue pillar (Restaurant, Spa, Rooftop, Event) has its own distinct visual identity within the page | High | Color/texture shift per section while maintaining brand coherence |
| Invitation-framed copy | "You are invited" framing vs. "Welcome to" — positions visitor as chosen, not browsed-in | Low | Copy strategy; costs nothing to implement; differentiates instantly |
| Mobile-specific gesture interactions | Tilt device = parallax shift (DeviceOrientation API); swipe reveals section detail | High | Progressive enhancement; falls back to scroll on unsupported devices |
| Lottie or SVG illustration as ambient element | Subtle animated botanical element (Jardin = garden) that loops without being distracting | Medium | Lottie (Bodymovin export from AE); single element, corner placement |

---

## Anti-Features

Things that actively undermine luxury perception. These are the equivalent of plastic menus at a
fine-dining restaurant.

| Anti-Feature | Why It Cheapens the Experience | What to Do Instead |
|--------------|-------------------------------|-------------------|
| Autoplay audio/video with sound | Startles, annoys, violates user trust — even Nobu doesn't do this | Opt-in ambient audio with elegant persistent toggle |
| Pop-up overlays for email capture | The Mailchimp popup is the McDonald's of email capture; instantly destroys luxury perception | Waitlist form embedded elegantly in a hero section or revealed on scroll-triggered invite |
| Stock photo aesthetic (generic travel shots) | Maldives sunsets and "happy couple on beach" reads as Booking.com | Custom placeholder: CSS gradients, textured surfaces, abstract space renders |
| Loading spinner (the circle/dots) | System UI element; breaks the designed experience | Brand lettermark animation or elegant fade-in progress |
| Bounce rate panic: too many CTAs | Multiple competing CTAs signal desperation; luxury brands are selective about what they offer | One primary CTA (waitlist), maximum one secondary (learn more / scroll down) |
| Sticky header that shrinks aggressively | The animated-shrinking-header is a template site behavior, not a luxury brand behavior | Either no sticky header, or a pure-transparent ultra-minimal one that appears only on upscroll |
| Social proof widgets (reviews, stars, follower counts) | Luxury brands do not cite social proof — the brand itself is the authority | Eliminate; if press coverage exists, editorial logo placement only (not star ratings) |
| Bright accent colors (orange, red, green CTAs) | Hospitality-specific: these colors are associated with fast food and budget travel | CTA color drawn from brand palette — often cream on dark, or charcoal on ivory |
| Hamburger menu that slides from left with overlay | The default template behavior; feels generic | Fullscreen menu overlay with brand typography, OR no menu at all on a single-page hype site |
| Section headers in all-caps bold sans | Reads as marketing, not editorial | Title case or sentence case serif; restraint in weight |
| Cookie banner full-width with multiple buttons | Unavoidable legally but presentation matters | Minimal bottom bar, single-line, small type, ghost button style |
| Chatbot / support widget | Completely breaks luxury atmosphere; a floating chat bubble on an Aman-style page is absurd | Remove entirely from pre-launch hype page |
| Parallax effect only (no depth) | Basic CSS parallax background images are a 2015 pattern; signals the developer used a template | Either no parallax (use cinematic scroll transitions instead) or true 3D depth |
| Responsive breakpoint jumps (snapping layout) | Visible layout shifts at specific breakpoints feel unpolished | Fluid typography (clamp()), fluid spacing; no obvious "mobile vs desktop" layout jump |
| Long-form text blocks in the hero | Luxury hospitality does not explain itself; it shows | Hero text: brand name + 1 line of atmospheric copy + CTA. Nothing more. |
| Video background that shows compression artifacts | Low-quality video is worse than no video | If no video: use a WebGL gradient or abstract 3D scene instead |
| Generic Google Maps embed | The default blue-pin map embed belongs on a local business listing | Custom-styled map (Mapbox with brand palette) or no map at all pre-launch |
| Multiple fonts (3+) | Font chaos signals lack of brand discipline | Two fonts maximum: one serif display, one clean sans |

---

## Feature Complexity Matrix

For Jardin specifically — mapping features to build effort and impact:

| Feature | Impact on Luxury Perception | Build Effort | Priority |
|---------|-----------------------------|--------------|----------|
| Serif + off-palette color system | Very High | Low | P0 — Foundational |
| Extreme whitespace discipline | Very High | Low | P0 — Foundational |
| Cinematic preloader | High | Medium | P0 — First impression |
| Full-viewport 3D hero (Three.js) | Very High | Very High | P0 — Core differentiator |
| Scroll-triggered section reveals | High | Medium | P0 — Expected by audience |
| Embedded waitlist (no popup) | High | Low | P0 — Primary conversion |
| Luxury countdown timer | Medium | Low | P1 — Signals opening urgency |
| Custom cursor (desktop) | Medium | Low | P1 — Polish signal |
| Grain texture overlay | High | Low | P1 — Transforms placeholder photography |
| Per-pillar section visual identity | High | Medium | P1 — Separates Jardin pillars |
| Copy as design element | Very High | Low | P1 — Copywriting discipline |
| Opt-in ambient sound | High | High | P2 — Differentiator, needs audio assets |
| Mobile tilt/gyroscope parallax | Medium | High | P2 — Progressive enhancement |
| Lottie botanical illustration | Medium | Medium | P2 — Brand personality |
| Scroll-velocity animations | High | High | P2 — Advanced polish |

---

## Feature Dependencies

```
3D Hero Scene
  └── Requires: Three.js / React Three Fiber setup
  └── Requires: Abstract geometry (no real assets needed for launch)
  └── Requires: Performance fallback for mobile (CSS gradient scene)

Cinematic Preloader
  └── Requires: Brand wordmark in SVG format
  └── Requires: GSAP or CSS animation

Scroll-triggered Reveals
  └── Requires: Lenis (smooth scroll) installed first
  └── Requires: GSAP ScrollTrigger

Per-Pillar Section Identity
  └── Requires: Color/texture design for each: Restaurant, Spa, Event, Rooftop
  └── Requires: Section transition mechanism (clip-path or canvas)

Ambient Sound
  └── Requires: Audio file (garden ambience / soft jazz)
  └── Requires: User interaction trigger (Web Audio API context)
  └── Requires: UI toggle component

Custom Cursor
  └── Requires: CSS-only or lightweight JS listener
  └── No dependencies
```

---

## MVP Recommendation

For Jardin's June 1, 2026 deadline with 3 months to build:

**Build first (P0 — foundational to luxury perception):**
1. Typographic system — serif display + brand palette (off-black + warm ivory + one accent)
2. Whitespace and spacing scale — every section breathes
3. Preloader — brand lettermark fade-in; sets tone for entire experience
4. Hero — full-viewport 3D scene (abstract botanical space) with brand statement overlay
5. Scroll-triggered section reveals — GSAP ScrollTrigger; Y-translate + opacity
6. Four pillar sections — Restaurant, Spa, Event Centre, Rooftop; distinct but coherent
7. Waitlist capture — embedded in hero and at page end; no popup
8. Countdown — typographically styled; not a widget

**Build second (P1 — separates elite from average):**
9. Grain texture overlay — immediate visual quality lift for placeholder images
10. Custom cursor — desktop only; minimal implementation
11. Per-pillar color shift — distinct atmosphere per section
12. Copy refinement — every headline treated as brand design, not placeholder text

**Defer (P2 — nice, but launch without if time-constrained):**
13. Opt-in ambient audio — needs proper audio asset; build if asset is available
14. Mobile gyroscope parallax — progressive enhancement only
15. Lottie botanical — only if motion design asset is ready

**Explicitly do not build (anti-features):**
- Email popup
- Chatbot
- Social proof widgets
- Sticky shrinking header
- Any color CTAs outside brand palette

---

## Mobile Experience Specifics

Lagos's target audience is disproportionately mobile. The mobile experience is not a fallback.

| Consideration | Recommendation |
|---------------|---------------|
| 3D hero on mobile | Render a CSS gradient + animated text scene instead of WebGL; Three.js on mobile is a performance risk; detect with `navigator.hardwareConcurrency` or a canvas performance test |
| Font size | Display type starts at 48px mobile; scales to 90-120px desktop via clamp() |
| Touch scroll | Native smooth scroll (no Lenis on mobile — it can fight iOS momentum scrolling) |
| CTA placement | Fixed bottom CTA bar on mobile ONLY (sticky "Join Waitlist" at bottom of screen); not on desktop |
| Section reveals | Reduce animation complexity on mobile; translate distance shorter, duration faster |
| Gyroscope parallax | Opt-in progressive enhancement; do not break experience if denied |
| Loading | Mobile users on variable LTE connections; 3D fallback is critical; image assets must be lazy-loaded and optimized (WebP, max 200KB per image) |

---

## Luxury Hospitality-Specific Copy Patterns

These are design decisions, not just content decisions — they affect feature requirements.

| Pattern | Example | Anti-Pattern |
|---------|---------|--------------|
| Location as identity | "Victoria Island. Lagos." — separate statements | "Located at Victoria Island, Lagos, Nigeria" |
| Opening as event | "June 2026" as standalone typography | "Opening June 1, 2026 — Stay tuned!" |
| CTA as invitation | "Join the List" / "Reserve Your Place" | "Sign Up" / "Subscribe" / "Get Notified" |
| Brand statement as poetry | "Where the garden meets the city." | "A luxury restaurant, spa, and event venue..." |
| Absence as exclusivity | Pillar pages that tease with one image + one line, no spec list | "Features include: 8 treatment rooms, 3 menus..." |

---

## Sources and Confidence Assessment

| Claim Area | Confidence | Basis |
|------------|------------|-------|
| Nobu/Cipriani/Aman design patterns | MEDIUM | Training data through August 2025; sites evolve |
| Typography conventions for luxury hospitality | HIGH | Consistent across category over multiple years |
| Anti-features (what cheapens luxury) | HIGH | Pattern holds across all reference brands |
| 3D/WebGL feature set for hospitality | MEDIUM | Emerging pattern; Superflux, Jacquemus, Cartier confirmed; hospitality specific is rarer |
| Mobile-specific recommendations | HIGH | iOS/Android scroll behavior is well-documented |
| Sound design as differentiator | MEDIUM | Observed on 3–4 reference sites; not universal |
| Copy patterns | HIGH | Consistent across luxury hospitality category |

**Note:** WebSearch and WebFetch were unavailable for live verification. Key claims about
typography, whitespace, CTA patterns, and anti-features are based on cross-referenced training
data across 6+ reference brands and are HIGH confidence. Claims about specific sites' current
implementations (Nobu 2026, Aman 2026) should be spot-checked before treating as authoritative.
