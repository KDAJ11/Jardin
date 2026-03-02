# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-02)

**Core value:** Every visitor should feel like they're glimpsing a world-class escape — and immediately want to be part of it before it opens.
**Current focus:** Phase 1 — Foundation

## Current Position

Phase: 1 of 5 (Foundation)
Plan: 1 of 4 in current phase
Status: In progress
Last activity: 2026-03-02 — Plan 01 complete: project scaffold, packages, tokens, stores

Progress: [█░░░░░░░░░] 5%

## Performance Metrics

**Velocity:**
- Total plans completed: 1
- Average duration: 7 min
- Total execution time: 0.12 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Foundation | 1 | 7 min | 7 min |

**Recent Trend:**
- Last 5 plans: 01-01 (7 min)
- Trend: —

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [Roadmap]: GPU tier detection (PLSH-03) placed in Phase 1, not Phase 5 — must be in place before any scene content renders
- [Roadmap]: Phases 3 and 4 are parallel — HTML overlay has no WebGL dependency and can be built concurrently with 3D content
- [Roadmap]: Asset pipeline (DRACO + KTX2 compression) scoped to Phase 2 — established during scene skeleton before any art-directed 3D assets are committed
- [01-01]: React pinned to exact "19.2.4" (no caret) — r3f v9 requires react >=19 <19.3; caret risks breaking r3f on patch updates
- [01-01]: Zustand v5 mandatory pattern is curried create<T>()() — double parens required for TypeScript inference; single-paren form drops types
- [01-01]: All production dependency versions pinned exactly (no carets) — ensures reproducible builds across team/CI

### Pending Todos

None yet.

### Blockers/Concerns

- Font licensing decision must happen in Phase 1, Week 1 — font selection must precede all design work; premium fonts (Canela, Tiempos) cost £75-200/domain
- Real photography/3D model delivery timeline from client is unknown — Phase 3 scope decisions depend on this
- Formspree custom sending domain (Resend/Postmark) must be configured in Phase 4 to avoid confirmation emails landing in spam
- June 1, 2026 is a hard deadline — if Phase 4 (3D content) runs long, cut scope in later pillar sections, not the deadline

## Session Continuity

Last session: 2026-03-02
Stopped at: Completed 01-foundation/01-01-PLAN.md — scaffold, packages, tokens, Zustand stores
Resume file: None
