---
phase: 04-html-overlay
plan: 02
subsystem: waitlist-form
tags: [formspree, react, form, animation, css]
dependency_graph:
  requires:
    - src/styles/tokens.css
    - src/styles/globals.css
  provides:
    - src/components/html/WaitlistForm.tsx
    - src/styles/waitlist.css
  affects:
    - App.tsx (when WaitlistForm is wired in Plan 04)
tech_stack:
  added: []
  patterns:
    - Plain fetch POST (no Formspree SDK) with JSON body and Accept header
    - FormState union type (idle | submitting | success | error)
    - useId() for accessible label/input association (React 18+)
    - SVG stroke-dashoffset animation for checkmark draw effect
    - prefers-reduced-motion override disables all waitlist animations
key_files:
  created:
    - src/components/html/WaitlistForm.tsx
    - src/styles/waitlist.css
  modified:
    - src/styles/globals.css
decisions:
  - Plain fetch chosen over @formspree/react SDK — zero extra dependency, same API surface
  - useId() for input/label pairing — React 18 built-in, no library needed
  - noValidate on form element — disables browser native validation UI for consistent cross-browser styling
  - Email retained on error — user corrects and resubmits without re-typing
  - Success state replaces entire form section — not a toast or alert, an animated full-state transition
  - VITE_FORMSPREE_ID warns (console.warn) in dev if unset, enters error state — does NOT crash so UI is testable without Formspree configured
metrics:
  duration_minutes: 2
  completed_date: "2026-03-02T16:42:25Z"
  tasks_completed: 2
  files_created: 2
  files_modified: 1
requirements_addressed:
  - WAIT-01
  - WAIT-04
---

# Phase 4 Plan 02: WaitlistForm Component Summary

**One-liner:** Formspree email capture via plain fetch with a 4-state machine (idle/submitting/success/error) and SVG stroke-dashoffset success animation.

## What Was Built

### WaitlistForm.tsx

Self-contained React component at `src/components/html/WaitlistForm.tsx`. Manages the complete form lifecycle with no external form library.

**State machine:**

```
idle → submitting → success
              ↓
            error (email retained, error clears on next keystroke)
```

**Formspree integration (plain fetch, no SDK):**
```typescript
const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ email }),
})
```

**Env var access:**
```typescript
const FORM_ID = import.meta.env.VITE_FORMSPREE_ID as string | undefined
```

**Dev safety:** If `VITE_FORMSPREE_ID` is not set, the form fires `console.warn` and enters error state — it does NOT crash. UI is fully testable without Formspree configured.

**Accessibility:**
- `useId()` pairs `<label htmlFor>` with `<input id>` — React 18+ built-in
- `role="alert"` on error paragraph — announced by screen readers without focus shift
- `aria-label="Waitlist signup"` on form element
- `aria-hidden="true"` on decorative SVG elements

### waitlist.css

All form styles at `src/styles/waitlist.css`, imported in `globals.css`.

**Design token usage:**
- `var(--color-gold)` — CTA button border, hover fill, SVG checkmark stroke
- `var(--color-ivory)` — input text, heading color, success confirmation text
- `var(--color-stone)` — placeholder text, subtitle, success sub-text
- `var(--color-forest)` — input background (rgba at 40%/60%)
- `var(--color-void)` — button hover text color
- `var(--type-label)` — button font size
- `var(--type-body)` — input font size, subtitle
- `var(--type-title)` — section heading
- `var(--type-heading)` — success confirmation text

**Success animation sequence (CSS keyframes):**
1. `waitlist-appear` (0s, 0.8s) — entire success container fades + slides up
2. `waitlist-ring-expand` (0s, 0.7s) — gold ring scales from 0.6 to 1
3. `waitlist-check-draw` (0.4s delay, 0.5s) — SVG polyline stroke-dashoffset 20→0
4. `waitlist-fade-up` (0.6s delay, 0.6s) — primary text fades + slides up
5. `waitlist-fade-up` (0.85s delay, 0.6s) — sub-text fades + slides up

**Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets all animated elements to `animation: none; opacity: 1; transform: none` — form is fully usable without motion.

**Responsive layout:** Form row is `flex-direction: column` on mobile, `flex-direction: row` at 540px+ — input stretches to fill, button stays compact.

## Executor Handoff — Formspree Setup

The component is wired but the form ID must be configured before submissions land in any dashboard:

1. Go to https://formspree.io/dashboard → click **New Form** → name it **Jardin Waitlist**
2. Copy the 8-character form ID from the endpoint URL (e.g. `https://formspree.io/f/xpwzgkab` → ID is `xpwzgkab`)
3. In the project root, create or edit `.env.local`:
   ```
   VITE_FORMSPREE_ID=xpwzgkab
   ```
4. In Formspree form settings:
   - **Notifications** → add your email address to receive submission alerts
   - **Autoresponse** → toggle ON → subject: `Jardin Lagos — you're on the list`
5. Restart the dev server after adding the env var

Without step 3, the form enters error state in dev with `console.warn` — this is expected and safe.

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check

### Files exist
- `src/components/html/WaitlistForm.tsx` — FOUND
- `src/styles/waitlist.css` — FOUND
- `waitlist.css` imported in `src/styles/globals.css` — FOUND

### Commits exist
- `686e6e1` — feat(04-02): create waitlist.css
- `c0f8353` — feat(04-02): build WaitlistForm component

### Build
- `npm run build` exits 0 — no TypeScript errors

## Self-Check: PASSED
