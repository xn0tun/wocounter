# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `tsc --noEmit` (type check) then `vite build`; output is a single self-contained `dist/index.html` (`vite-plugin-singlefile`)
- `npm test` — `vitest run` (jsdom, setup in `src/test-setup.ts`)
- Single test file: `npx vitest run src/domain/calc.test.ts`; single test by name: `npx vitest run -t "name"`

There is no linter configured.

Tests: vitest globals are off (import `describe`/`it`/`expect` from `vitest`); RTL cleanup is wired manually in `src/test-setup.ts`.

## What this is

Work-Day Tracker: a client-only app for non-EU students in Germany (§16b) to track worked days against the yearly limit (default 140 days = 280 half-days). No backend; data lives in `localStorage`. It is a personal log, never a legal verdict (keep the disclaimer and avoid "you are legally fine" wording). Full design and rules: `docs/superpowers/specs/2026-11-21-wocounter-design.md`; the implementation plan is in `docs/superpowers/plans/`. `dist/` and `.superpowers/` (agent planning artifacts) are gitignored.

## Architecture

Three layers; keep them separated:

- `src/domain/` — pure TypeScript, no React, no `Date` timezone dependence. Dates are `YYYY-MM-DD` strings (`ISODate`, see `dates.ts`). Contains counting (`calc`, `halves`), `forecast`, `whatif`, and `validate` (entry draft validation, shared by the form and by import).
- `src/storage/state.ts` — serialisation, `parseState` (used for localStorage load *and* JSON import; reports errors via messages from `en.ts`), storage key `wocounter:v1`.
- `src/hooks/useAppState.ts` — the single state holder. Keeps `AppState` in a ref, persists on every commit, falls back to in-memory storage if `localStorage` is unavailable, and copies unreadable stored data to `wocounter:v1:backup` before it can be overwritten. `App` accepts an optional `storage` prop so tests can inject one.
- `src/components/` + `App.tsx` — UI; `App` switches views (`home` / `history` / `whatif`) and owns modals for entry form and settings.

Key domain rules (easy to get wrong):

- Entries are stored as **ranges** (`startDate`, `endDate`, `weekdays` as ISO 1=Mon..7=Sun, `hoursPerDay`); counted days are derived at display time, never stored.
- Counting is in **half-days**: ≤4 h/day = 1 unit, >4 h = 2 units. The counter is per calendar year and each date belongs to its own year.
- Only `work` and `voluntary_internship` count (`COUNTED_TYPES` in `types.ts`); `mandatory_internship` and `university_assistant` do not.
- Crossing the 80%/95%/limit thresholds warns but never blocks saving.
- No holiday calendar and no year switcher (home always shows the current year).

## i18n

All user-facing strings, including `aria-label`s and import error messages, live in `src/i18n/en.ts` and are read via `t(key, vars)` (`{name}` placeholders). Do not hardcode UI text in components. UI is English only for now; the dictionary is structured so another language can be added.
