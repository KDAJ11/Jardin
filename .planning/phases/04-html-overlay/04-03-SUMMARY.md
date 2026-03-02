---
phase: 04-html-overlay
plan: 03
subsystem: ui
tags: [react, typescript, css, countdown-timer, floating-cta, animation]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Design tokens (--color-gold, --color-void, etc.) in tokens.css; globals.css import chain

provides:
  - FloatingCTA — fixed z-index 50 button that smooth-scrolls to #section-waitlist on click
  - CountdownTimer — WAT-accurate D/H/M countdown to June 1 2026 with 60s setInterval
  - floating.css — all styles for both components using only var(--color-*) tokens

affects:
  - 04-html-overlay/04-04 (App.tsx wiring — FloatingCTA and CountdownTimer placed into layout)
  - Any future component rendered above z-index 50 should note the existing z-index stack

# Tech tracking
tech-stack:
  added: []
  patterns:
    - ISO 8601 offset in Date constructor for TZ-agnostic WAT handling
    - 60s setInterval for minutes-precision countdown (avoids wasted renders from 1s ticks)
    - getTimeLeft passed as initializer function (not called) to useState — avoids StrictMode double-call
    - Graceful no-op on scroll target absent (DOM not yet wired)

key-files:
  created:
    - src/components/html/FloatingCTA.tsx
    - src/components/html/CountdownTimer.tsx
    - src/styles/floating.css
  modified:
    - src/styles/globals.css

key-decisions:
  - "FloatingCTA z-index: 50 — above canvas (0) and HTML overlay (1), below CustomCursor (9999) and Preloader (10000)"
  - "CountdownTimer WAT via new Date('2026-06-01T00:00:00+01:00') — ISO 8601 offset is TZ-agnostic, correct regardless of visitor's local timezone"
  - "setInterval(tick, 60_000) — 60s interval matches D/H/M-only display; 1s interval would waste 60x CPU cycles for a digit that never changes"
  - "cta-enter animation delay 3s — matches preloader exit timing so FloatingCTA appears after Preloader unmounts"
  - "getTimeLeft passed as useState initializer function — avoids double-call side-effect in React StrictMode"

patterns-established:
  - "WAT date pattern: new Date('YYYY-MM-DDTHH:MM:SS+01:00') — use ISO 8601 offset for all Nigeria/WAT dates"
  - "Countdown interval: match interval duration to lowest displayed unit (60s for minutes-only display)"

requirements-completed: [WAIT-02, WAIT-03]

# Metrics
duration: 3min
completed: 2026-03-02
---

# Phase 4 Plan 03: FloatingCTA and CountdownTimer Summary

**Fixed-position waitlist CTA (z-index 50, 3s entrance) and WAT countdown timer (ISO 8601 +01:00, 60s tick) — both styled with design tokens, no hardcoded hex**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-02T16:40:22Z
- **Completed:** 2026-03-02T16:43:00Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- FloatingCTA renders a fixed bottom-right "Join the List" button at z-index 50 with backdrop-filter blur, entrance animation delayed 3s after preloader exits, and 44px minimum touch target
- CountdownTimer computes correct D/H/M to June 1 2026 00:00:00 WAT using ISO 8601 offset `+01:00` in the Date constructor — result is TZ-agnostic regardless of visitor's local timezone
- floating.css owns all styles for both components using only `var(--color-*)` tokens — zero hardcoded brand hex values
- `prefers-reduced-motion` handled for FloatingCTA entrance animation; CountdownTimer has no decorative animations to disable

## Task Commits

1. **Task 1: Create floating.css with FloatingCTA and CountdownTimer styles** - `cd0f007` (feat)
2. **Task 2: Build FloatingCTA and CountdownTimer components** - `8635c0f` (feat)

**Plan metadata:** (docs commit — created after this section)

## Files Created/Modified

- `src/styles/floating.css` — All CSS for FloatingCTA (.floating-cta, .floating-cta__btn) and CountdownTimer (.countdown, .countdown__unit, .countdown__value, .countdown__label, .countdown__sep); cta-enter keyframe; prefers-reduced-motion blocks
- `src/components/html/FloatingCTA.tsx` — Fixed-position button component; handleClick smooth-scrolls to #section-waitlist via scrollIntoView; graceful no-op if element absent
- `src/components/html/CountdownTimer.tsx` — Stateful countdown with useState + useEffect; TARGET = new Date('2026-06-01T00:00:00+01:00'); 60s setInterval; clearInterval cleanup; role="timer" accessibility
- `src/styles/globals.css` — Added `@import './floating.css'` to style import chain

## Decisions Made

**FloatingCTA z-index: 50**
Confirmed against the z-index architecture established in Plan 01-02:
- canvas wrapper: z-index 0
- HTML overlay div: z-index 1
- FloatingCTA: z-index 50 (above both, well below cursor/preloader)
- CustomCursor: z-index 9999
- Preloader: z-index 10000

z-index 50 gives plenty of headroom between the content layer and the cursor layer for any future fixed elements that may need to layer between them.

**WAT timezone via ISO 8601 offset**
`new Date('2026-06-01T00:00:00+01:00')` is the authoritative WAT date. Nigeria does not observe DST, so UTC+1 is constant year-round. The ISO 8601 offset notation means JavaScript parses it correctly regardless of what timezone the visitor's browser reports — no `Intl.DateTimeFormat` manipulation needed.

**60-second interval, not 1-second**
The display shows only days, hours, and minutes — never seconds. A 1-second interval would fire 60 React state updates (and therefore 60 re-renders) for every visible change. 60s interval matches the display cadence exactly: one tick per visible update. This is the intentional luxury cadence — a ticking seconds counter would feel cheap and anxious against the brand aesthetic.

**3-second entrance delay on FloatingCTA**
The preloader plays for approximately 2.8s total (wordmark draw ~1.8s + fade ~0.6s + buffer). The 3s CSS animation delay on `.floating-cta` ensures the button fades in only after the preloader has exited, keeping the initial brand moment clean and uncluttered.

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

None. Build passed cleanly on first attempt for both tasks. The pre-existing chunk size warning (1123kB JS bundle) is unrelated to this plan and present before these changes.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- `FloatingCTA` and `CountdownTimer` are ready to be imported and placed in `App.tsx` (Plan 04)
- FloatingCTA targets `#section-waitlist` — this id must be applied to the waitlist section wrapper in Plan 04; FloatingCTA gracefully no-ops until then
- Both components are Wave 1 deliverables — available immediately for Plan 04 wiring

## Self-Check: PASSED

- FOUND: src/styles/floating.css
- FOUND: src/components/html/FloatingCTA.tsx
- FOUND: src/components/html/CountdownTimer.tsx
- FOUND: .planning/phases/04-html-overlay/04-03-SUMMARY.md
- FOUND: commit cd0f007 (feat: floating.css)
- FOUND: commit 8635c0f (feat: FloatingCTA and CountdownTimer)

---
*Phase: 04-html-overlay*
*Completed: 2026-03-02*
