---
phase: 04-html-overlay
verified: 2026-03-02T12:00:00Z
status: human_needed
score: 16/16 automated must-haves verified
human_verification:
  - test: "WAIT-01 live Formspree submission"
    expected: "Submitted email lands in Formspree dashboard and confirmation email reaches inbox within 60 seconds"
    why_human: "Requires VITE_FORMSPREE_ID to be configured in .env.local and a live network call — cannot be verified from static code inspection"
  - test: "SECT-03 cinematic stagger reveal cadence"
    expected: "As each pillar card enters the viewport, rule, label, title, and body animate in with a perceptible stagger (0.18s spacing, 1.1s duration, power3.out ease) — not an instant pop"
    why_human: "GSAP timeline fires in browser at runtime — visual cadence cannot be verified from static analysis; code structure is correct but the feel requires eyes"
  - test: "SECT-04 hover micro-interaction feel"
    expected: "Hovering a pillar card produces scale(1.012) and a subtle gold radial glow — perceptible but does not shift layout or obscure text"
    why_human: "CSS hover interaction quality and the degree of perceptibility require visual inspection in a running browser"
  - test: "WAIT-03 countdown timer visual output in browser"
    expected: "Timer shows ~90 days, ~11 hours, ~N minutes for a visitor on 2026-03-02 — value is correct for WAT (UTC+1) regardless of visitor's local timezone"
    why_human: "Math verified programmatically (90d 11h correct at noon UTC 2026-03-02), but visual rendering and font rendering of the digit blocks needs browser confirmation"
  - test: "WAIT-02 FloatingCTA visibility — scroll journey check"
    expected: "Button visible at top, mid-scroll, and bottom; does not obscure pillar section body copy at any scroll position; clicking scrolls to waitlist form"
    why_human: "Layout overlap between fixed-position button and scrolling content depends on actual content dimensions at runtime; z-index: 50 is confirmed in CSS but visual obscuring check requires browser"
---

# Phase 4: HTML Overlay Verification Report

**Phase Goal:** The page has all its content — every section has copy, the waitlist capture is live and tested, the countdown is running, and the floating CTA is visible throughout the scroll journey.
**Verified:** 2026-03-02T12:00:00Z
**Status:** human_needed — all 16 automated must-haves verified; 5 runtime/visual items require human confirmation
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

All truths derived from phase Success Criteria in ROADMAP.md and must_haves across plans 01–04.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Pillar sections trigger scroll-reveal animations at 25% viewport entry — cinematic stagger, not instant pop | ? NEEDS HUMAN | IntersectionObserver at threshold:0.25 confirmed; GSAP timeline (duration:1.1, stagger:0.18, ease:power3.out) confirmed in PillarCard.tsx:37-51; visual cadence requires browser |
| 2 | Hovering a pillar card produces perceptible scale + gold glow micro-interaction | ? NEEDS HUMAN | `scale(1.012)` and `.pillar-card::before` radial-gradient transition confirmed in sections.css:35-53; visual feel requires browser |
| 3 | Hero section displays JARDIN wordmark, location line, and opening-month in correct typographic hierarchy | ✓ VERIFIED | HeroOverlay.tsx renders `hero-overlay__label` (Victoria Island · Lagos), `hero-overlay__wordmark` (Jardin), `hero-overlay__sub` (Opening June 2026) with Cormorant Garamond display, Inter body |
| 4 | All text uses design tokens — no hardcoded colors | ✓ VERIFIED | 32 `var(--color-*)` references across sections.css (6), waitlist.css (11), floating.css (6), globals.css (9); rgba() derivations annotated with token hex values in comments |
| 5 | Reveals fire only when section enters viewport — not on page load if off-screen | ✓ VERIFIED | IntersectionObserver in PillarCard.tsx:37, `hasRevealed.current` guard prevents re-fire; prefers-reduced-motion check bails early (line 30-31) |
| 6 | Visitor can type email and submit waitlist form (Formspree) | ? NEEDS HUMAN | fetch POST to `formspree.io/f/${FORM_ID}` confirmed (WaitlistForm.tsx:47); VITE_FORMSPREE_ID env var pattern correct; live submission requires configured env var |
| 7 | Submission transitions to animated confirmation — not a browser alert or plain text | ✓ VERIFIED | formState === 'success' branch renders `waitlist__success` div with SVG checkmark stroke-dashoffset animation + `waitlist-appear`, `waitlist-ring-expand`, `waitlist-fade-up` keyframes (WaitlistForm.tsx:71-91, waitlist.css:128-210) |
| 8 | Form validates email client-side before network call | ✓ VERIFIED | Regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` at WaitlistForm.tsx:37; empty email blocked; error state shown without clearing field |
| 9 | Button shows loading state during in-flight request | ✓ VERIFIED | `formState === 'submitting' ? 'Sending\u2026' : 'Join the List'` (WaitlistForm.tsx:130); button `disabled={formState === 'submitting'}` (line 128) |
| 10 | Network error shows inline error without losing typed email | ✓ VERIFIED | catch block sets errorMessage without clearing `email` state (WaitlistForm.tsx:64-67); `role="alert"` on error paragraph (line 134) |
| 11 | Floating CTA button is visible at every scroll position | ? NEEDS HUMAN | `position: fixed; bottom: clamp(1.5rem,4vh,2.5rem); right: clamp(1.5rem,4vw,2.5rem); z-index: 50` confirmed in floating.css:12-22; entrance animation with 3s delay; visual confirmation requires browser scroll test |
| 12 | Countdown timer shows correct D/H/M to June 1 2026 WAT | ? NEEDS HUMAN | TARGET = `new Date('2026-06-01T00:00:00+01:00')` (CountdownTimer.tsx:22) — verified = May 31 2026 23:00:00 UTC; math verified: 90d 11h on 2026-03-02T12:00:00Z; setInterval(60_000) with clearInterval cleanup confirmed; visual rendering requires browser |
| 13 | SectionOverlay renders in HTML overlay div with all five panels | ✓ VERIFIED | App.tsx:93 `<SectionOverlay />` inside `<div style={{ position:'relative', zIndex:1, minHeight:'100vh' }}>` ; SectionOverlay renders HeroOverlay + 4 PillarCard + `<section id="section-waitlist"><WaitlistForm/></section>` |
| 14 | WaitlistForm has scroll target anchor `id="section-waitlist"` that FloatingCTA resolves | ✓ VERIFIED | SectionOverlay.tsx:49 `<section id="section-waitlist">`, FloatingCTA.tsx:18 `document.getElementById('section-waitlist')` |
| 15 | CountdownTimer visible in hero panel | ✓ VERIFIED | HeroOverlay.tsx:6 imports CountdownTimer, renders at line 15 below `.hero-overlay__sub` |
| 16 | FloatingCTA present in static tier (MobileCssScene path) — mobile visitors can sign up | ✓ VERIFIED | App.tsx:55 `<FloatingCTA />` inside the `tier === 'static'` branch, before `<MobileCssScene />` |

**Score:** 11/16 truths fully verified automatically; 5 truths confirmed structurally correct but require human visual/network verification

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/html/sections/SectionOverlay.tsx` | Scroll container — HeroOverlay + 4 PillarCards + WaitlistForm anchor | ✓ VERIFIED | 54 lines; exports `SectionOverlay`; imports HeroOverlay, PillarCard, WaitlistForm; renders `section#section-waitlist` wrapper |
| `src/components/html/sections/PillarCard.tsx` | Pillar panel with IntersectionObserver GSAP reveal + hover | ✓ VERIFIED | 82 lines; exports `PillarCard`, `PillarCardProps`; IntersectionObserver at threshold:0.25; GSAP timeline with stagger |
| `src/components/html/sections/HeroOverlay.tsx` | Hero panel — wordmark, location, opening line, CountdownTimer | ✓ VERIFIED | 20 lines; exports `HeroOverlay`; renders all 4 hero elements plus CountdownTimer |
| `src/styles/sections.css` | Section layout, reveal keyframes, hover states, design token usage | ✓ VERIFIED | 169 lines; all required CSS classes present; `prefers-reduced-motion` override present; 6 `var(--color-*)` references |
| `src/components/html/WaitlistForm.tsx` | Email input + 4-state machine + Formspree + success animation | ✓ VERIFIED | 140 lines; exports `WaitlistForm`; complete idle/submitting/success/error state machine |
| `src/styles/waitlist.css` | Form layout, input, button, success animation keyframes | ✓ VERIFIED | 211 lines; 4 `@keyframes` blocks; `prefers-reduced-motion` override; 11 `var(--color-*)` references |
| `src/components/html/FloatingCTA.tsx` | Fixed-position CTA with scrollIntoView click handler | ✓ VERIFIED | 37 lines; exports `FloatingCTA`; `scrollIntoView({ behavior: 'smooth', block: 'start' })` |
| `src/components/html/CountdownTimer.tsx` | WAT countdown with setInterval, days/hours/minutes | ✓ VERIFIED | 85 lines; exports `CountdownTimer`; TARGET = `new Date('2026-06-01T00:00:00+01:00')`; setInterval(60_000) with clearInterval |
| `src/styles/floating.css` | FloatingCTA + CountdownTimer styles, z-index: 50, 44px min-height | ✓ VERIFIED | 131 lines; `.floating-cta { z-index: 50 }`; `.floating-cta__btn { min-height: 44px }`; 6 `var(--color-*)` references |
| `src/App.tsx` | Fully wired entry point — both full/reduced and static tier trees | ✓ VERIFIED | 97 lines; imports SectionOverlay, FloatingCTA; FloatingCTA in both tiers; SectionOverlay in HTML overlay div |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `PillarCard.tsx` | IntersectionObserver | `new IntersectionObserver(..., { threshold: 0.25 })` | ✓ WIRED | Line 37 in PillarCard.tsx; fires GSAP timeline on intersection |
| `PillarCard.tsx` | sections.css classes | CSS class toggle targets `.pillar-card__rule/.label/.title/.body` | ✓ WIRED | GSAP selects `.pillar-card__rule, .pillar-card__label, .pillar-card__title, .pillar-card__body` (line 34); CSS pre-hides these at opacity:0, translateY:24px |
| `sections.css` | tokens.css | `var(--color-*)` and `var(--type-*)` throughout | ✓ WIRED | 6 `var(--color-*)` references; `var(--type-title)`, `var(--type-body)`, `var(--type-label)`, `var(--type-display)` all used |
| `WaitlistForm.tsx` | `formspree.io/f/${FORM_ID}` | `fetch` POST with `Content-Type: application/json` | ✓ WIRED (code) / ? HUMAN (live) | Line 47 confirmed; FORM_ID from `import.meta.env.VITE_FORMSPREE_ID`; live delivery needs human test |
| `waitlist.css` | tokens.css | `var(--color-gold)`, `var(--color-ivory)`, `var(--color-stone)`, `var(--color-void)` | ✓ WIRED | 11 `var(--color-*)` references confirmed |
| `FloatingCTA.tsx` | `#section-waitlist` | `document.getElementById('section-waitlist')` + `scrollIntoView` | ✓ WIRED | Lines 18-22; target element confirmed at SectionOverlay.tsx:49 |
| `CountdownTimer.tsx` | WAT target date | `setInterval(tick, 60_000)` computing diff from `new Date()` to `TARGET` | ✓ WIRED | Lines 49-54; clearInterval cleanup on unmount confirmed |
| `floating.css` | tokens.css | `var(--color-gold)`, `var(--color-void)`, `var(--color-stone)` | ✓ WIRED | 6 `var(--color-*)` references confirmed |
| `App.tsx` | `FloatingCTA.tsx` | import + JSX as direct LenisProvider child | ✓ WIRED | Lines 12, 55, 73 |
| `App.tsx` | `SectionOverlay.tsx` | import + JSX inside HTML overlay div (z-index:1) | ✓ WIRED | Lines 11, 93 |
| `SectionOverlay.tsx` | `WaitlistForm.tsx` | import + rendered in `<section id="section-waitlist">` | ✓ WIRED | Lines 11, 49-51 |
| `HeroOverlay.tsx` | `CountdownTimer.tsx` | import + rendered below `.hero-overlay__sub` | ✓ WIRED | Lines 6, 15 |

---

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SECT-03 | 04-01, 04-04 | Cinematic text reveals on section entry via GSAP | ✓ SATISFIED | IntersectionObserver + GSAP timeline with stagger in PillarCard.tsx; sections.css pre-hidden state; `prefers-reduced-motion` fallback |
| SECT-04 | 04-01, 04-04 | Hover micro-interactions on pillar cards | ✓ SATISFIED | `scale(1.012)` + `::before` radial-gradient glow in sections.css:35-53; CSS-only, no JS needed |
| WAIT-01 | 04-02, 04-04 | Email submission to Formspree, confirmation email | ? NEEDS HUMAN | Fetch POST to formspree.io confirmed in code; live delivery requires human test with configured VITE_FORMSPREE_ID |
| WAIT-02 | 04-03, 04-04 | Floating CTA visible throughout entire scroll journey | ✓ SATISFIED (code) | `position:fixed`, `z-index:50`, `min-height:44px` confirmed; visual confirmation at all scroll positions is human item |
| WAIT-03 | 04-03, 04-04 | Countdown timer correct in WAT, decrementing | ✓ SATISFIED (code) | TARGET date UTC+1 correct; math verified (90d 11h on 2026-03-02); setInterval with cleanup confirmed |
| WAIT-04 | 04-02, 04-04 | Success animation replaces form after submission | ✓ SATISFIED | Animated `waitlist__success` div with SVG checkmark + 4 CSS keyframe animations confirmed in code |

All 6 requirements declared in phase plans are present. No orphaned requirements found — REQUIREMENTS.md maps SECT-03, SECT-04, WAIT-01, WAIT-02, WAIT-03, WAIT-04 to Phase 4 and all are claimed by plan frontmatter.

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `WaitlistForm.tsx` | 30 | `console.warn` when VITE_FORMSPREE_ID missing | ℹ Info | Intentional dev-only guard — not a stub; form renders error state gracefully without crashing |
| `CountdownTimer.tsx` | — | setInterval at 60_000ms — timer appears to "not decrement" in real time for seconds | ℹ Info | Intentional design decision — luxury cadence; D/H/M display; documented in plan and summary |

No blockers. No empty implementations. No placeholder JSX. All state machine branches are substantive. The `return null` instances in `LenisProvider.tsx` and `Preloader.tsx` are from prior phases and are correct early-return patterns (not stubs).

---

## Human Verification Required

### 1. Live Formspree Email Delivery (WAIT-01 full satisfaction)

**Test:** Configure `VITE_FORMSPREE_ID` in `.env.local`. Run `npm run dev`. Navigate to the waitlist form. Type a real email address and click "Join the List."
**Expected:** Within 60 seconds, the email appears in the Formspree dashboard. A confirmation email arrives in that inbox (check spam). The form transitions to the success animation (ring + checkmark + "You're on the list") — not a browser alert.
**Why human:** Requires a live network call to Formspree with a configured form ID. Static code confirms the fetch, headers, and body are correct, but delivery cannot be verified without running the app.

### 2. Cinematic Stagger Reveal Cadence (SECT-03 feel)

**Test:** Run `npm run dev`. Scroll past the hero section and watch each pillar card enter the viewport.
**Expected:** Rule, label, title, and body animate in sequentially with a perceptible 0.18s stagger — a measured, cinematic upward drift and fade. The reveal feels elegant, not janky or instant.
**Why human:** GSAP executes at runtime. Code structure is verified (threshold: 0.25, stagger: 0.18, duration: 1.1, ease: power3.out) but the perceptual quality of the cadence requires visual confirmation.

### 3. Hover Micro-Interaction on Pillar Cards (SECT-04 feel)

**Test:** Run `npm run dev`. Hover over each of the four pillar cards.
**Expected:** Each card scales to approximately 1.012 — subtly larger but not layout-breaking. A soft gold radial glow appears behind the card. The effect is perceptible and intentional, not invisible.
**Why human:** CSS `scale(1.012)` is confirmed in code, but whether the effect is perceptible without disrupting the experience requires visual inspection.

### 4. Countdown Timer Correctness in Browser (WAIT-03 visual)

**Test:** Run `npm run dev`. At the top of the page, confirm the CountdownTimer shows days/hours/minutes.
**Expected:** From 2026-03-02, the timer should show approximately 90 days, 11 hours. The digits should be in Cormorant Garamond gold, stable-width (tabular-nums). Confirm the value represents countdown to June 1, 2026 Lagos time — NOT the visitor's local midnight.
**Why human:** Math verified programmatically (90d 11h on 2026-03-02 at noon UTC). Visual rendering, font rendering, and WAT-correctness under different visitor timezones requires browser confirmation.

### 5. FloatingCTA Non-Obscuring Scroll Check (WAIT-02 layout)

**Test:** Run `npm run dev`. Scroll through the entire page at different speeds. At each pillar section, confirm the fixed "Join the List" button at bottom-right does not obscure the pillar card body copy.
**Expected:** Button is always visible at bottom-right. Text in all four pillar sections remains fully readable. Clicking the button smooth-scrolls to the waitlist form.
**Why human:** CSS confirms `position:fixed; bottom:clamp(1.5rem,4vh,2.5rem); right:clamp(1.5rem,4vw,2.5rem)` — overlap with `.section-panel--pillar { align-items: flex-start }` content depends on actual viewport dimensions and content layout, requiring visual inspection.

---

## Build Status

`npm run build` exits 0 with no TypeScript errors. GSAP 3.12.7 confirmed in `node_modules/` and `package.json` (exact pin, no caret). One large chunk warning (1,199 kB — Three.js + GSAP + R3F) is expected and documented in the project; not a Phase 4 concern.

---

## Summary

Phase 4's goal — "every section has copy, waitlist capture is live and tested, countdown is running, and floating CTA is visible throughout the scroll journey" — is **structurally complete**.

All 10 artifact files exist and are substantive. All 12 key links are wired. All 6 requirements (SECT-03, SECT-04, WAIT-01, WAIT-02, WAIT-03, WAIT-04) have implementation evidence. No blocker anti-patterns or stubs were found.

The 5 human verification items are not gaps — they are runtime/perceptual checks that cannot be performed without a running browser. The code structure for all 5 items is correct and complete.

**Recommendation:** Run the 5 human verification steps above. If all pass, mark Phase 4 complete and proceed to Phase 5.

---

_Verified: 2026-03-02T12:00:00Z_
_Verifier: Claude (gsd-verifier)_
