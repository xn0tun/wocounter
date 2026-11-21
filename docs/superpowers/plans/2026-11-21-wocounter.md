# Work-Day Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-file web app (Vite + React + TypeScript) that tracks a non-EU student's working days against the yearly §16b limit and answers "what if I take this job?".

**Architecture:** Pure TypeScript domain modules (dates, half-day maths, yearly status, forecast, what-if) with no React; a small storage module (localStorage + JSON export/import); React components on top; one dictionary for all UI strings. `vite-plugin-singlefile` bundles everything into `dist/index.html`.

**Tech Stack:** Vite, React 18, TypeScript (strict), Vitest, @testing-library/react + jsdom, vite-plugin-singlefile. No other runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-11-21-wocounter-design.md`

## Global Constraints

- Counting unit is the half-day. Limit default 140 full days = 280 half-days; the limit is configurable as an integer of full days, 1–366.
- Hours per day: `0 < h <= 24`. `h <= 4` is 1 half-day; `h > 4` is 2 half-days.
- Calendar year counter: every worked date belongs to its own year.
- Counted types: `work`, `voluntary_internship`. Not counted: `mandatory_internship`, `university_assistant`.
- Colour: green when used < 70% of limit, yellow 70%–90% inclusive, red above 90%. Warning points 80% and 95%.
- Dates are `YYYY-MM-DD` strings; weekdays are ISO numbers 1 (Mon) to 7 (Sun). No code may depend on the time zone.
- Storage key `wocounter:v1`; stored shape `{version: 1, settings: {limitDays: number}, entries: Entry[]}`.
- UI language is English only; every user-visible string comes from `src/i18n/en.ts`.
- Fixed copy:
  - Disclaimer: "This is a personal tracking tool, not legal advice. Your real limit is written in the supplement to your residence permit. Both you and your employer are responsible for staying within the limit. If in doubt, ask the International Office or the Ausländerbehörde."
  - Over limit: "This would exceed your limit by {n} days. You need consent from the Ausländerbehörde."
  - Forecast, early year: "Not enough data for a forecast"
  - Self-employment hint: "Self-employment and freelance work need a separate permit and are not tracked here."
- No backend, no network requests, no analytics. `dist/index.html` must contain no external `<script src>` or `<link href>`.

## Review Focus

1. A range that crosses 31 December: each year gets only its own days (Task 3).
2. Hours exactly 4 → half-day, 4.5 → full day, 0 and above 24 rejected (Task 2).
3. A range in which none of the chosen weekdays occurs (e.g. Sat–Sun with Mon–Fri) counts 0 days; the form refuses to save it (Tasks 3 and 9).
4. Corrupt localStorage content or a foreign/invalid imported JSON file: no crash, and existing data is never overwritten by a bad import (Task 6).
5. Used exactly equal to the limit is "0 left", not "exceeds"; a limit lowered below current usage shows an over-limit state (Tasks 5 and 8).

---

### Task 1: Project scaffold and single-file build

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/test-setup.ts`, `src/smoke.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build` (outputs one `dist/index.html`), `test` (`vitest run`). Vitest runs with jsdom and `src/test-setup.ts` (imports `@testing-library/jest-dom/vitest`).

- [ ] **Step 1:** In the project root run `git init`, then create the project by hand (not with a generator that overwrites the existing `docs/` and `.superpowers/` folders). `.gitignore` lists `node_modules`, `dist`, `.superpowers`.
- [ ] **Step 2:** `npm install react react-dom` and `npm install -D vite @vitejs/plugin-react vite-plugin-singlefile typescript vitest jsdom @testing-library/react @testing-library/jest-dom @types/react @types/react-dom`. TypeScript `strict: true`. `vite.config.ts` uses the react plugin and `viteSingleFile()`, with `base: './'` and the Vitest `test` block (`environment: 'jsdom'`, `setupFiles: ['src/test-setup.ts']`).
- [ ] **Step 3: Write the smoke test** `src/smoke.test.ts`: `expect(1 + 1).toBe(2)`. Run `npm test`, expect PASS (proves the runner and jsdom are wired).
- [ ] **Step 4:** `src/App.tsx` renders `<h1>Work-day tracker</h1>`; `src/main.tsx` mounts it into `#root`.
- [ ] **Step 5: Verify the single-file build.** Run `npm run build`, then `ls dist` (expect only `index.html`) and `grep -c '<script src' dist/index.html` (expect `0`).
- [ ] **Step 6:** Commit `chore: scaffold vite react ts with single-file build`.

---

### Task 2: Dates and half-day maths

**Files:**
- Create: `src/domain/dates.ts`, `src/domain/halves.ts`
- Test: `src/domain/dates.test.ts`, `src/domain/halves.test.ts`

**Interfaces:**
- Produces (`dates.ts`):
  - `type ISODate = string`
  - `parseISO(s: string): {y: number; m: number; d: number} | null` — strict: rejects `2026-02-29`, accepts `2028-02-29`, rejects non-`YYYY-MM-DD` text
  - `addDays(iso: ISODate, n: number): ISODate`
  - `isoWeekday(iso: ISODate): number` (1 = Mon … 7 = Sun)
  - `eachDate(start: ISODate, end: ISODate): ISODate[]` (inclusive; empty if end < start)
  - `yearOf(iso: ISODate): number`
  - `dayOfYear(iso: ISODate): number`
  - `todayISO(): ISODate` (local date)
- Produces (`halves.ts`):
  - `hoursToHalves(hours: number): 1 | 2 | null` (null when invalid)
  - `formatDays(halves: number): string` — `194 → "97"`, `195 → "97.5"`

- [ ] **Step 1: Write failing tests** with these assertions:
  - `parseISO('2026-02-29')` is `null`; `parseISO('2028-02-29')` is `{y: 2028, m: 2, d: 29}`; `parseISO('2026-7-1')` is `null`
  - `addDays('2026-12-31', 1)` is `'2027-01-01'`; `addDays('2028-03-01', -1)` is `'2028-02-29'`
  - `isoWeekday('2026-07-01')` is `3`; `isoWeekday('2026-07-05')` is `7`
  - `eachDate('2026-12-30', '2027-01-02')` has length 4; `eachDate('2026-05-02', '2026-05-01')` is `[]`
  - `dayOfYear('2026-03-01')` is `60`; `dayOfYear('2028-03-01')` is `61`
  - `hoursToHalves(4)` is 1; `4.5` is 2; `0.5` is 1; `8` is 2; `24` is 2; `0`, `-1`, `24.5`, `NaN` are `null`
  - `formatDays(194)` is `"97"`; `formatDays(195)` is `"97.5"`; `formatDays(0)` is `"0"`
- [ ] **Step 2:** Run `npm test`, expect FAIL (modules missing).
- [ ] **Step 3: Implement** both modules. Do date arithmetic with `Date.UTC` so the local time zone never matters; `todayISO` reads local year/month/day.
- [ ] **Step 4:** Run `npm test`, expect PASS.
- [ ] **Step 5:** Commit `feat: date helpers and half-day conversion`.

---

### Task 3: Entries, validation, yearly totals and status

**Files:**
- Create: `src/domain/types.ts`, `src/domain/calc.ts`, `src/domain/validate.ts`
- Test: `src/domain/calc.test.ts`, `src/domain/validate.test.ts`

**Interfaces:**
- Consumes: Task 2 (`eachDate`, `isoWeekday`, `yearOf`, `hoursToHalves`, `parseISO`).
- Produces (`types.ts`):
  - `type EntryType = 'work' | 'voluntary_internship' | 'mandatory_internship' | 'university_assistant'`
  - `interface Entry { id: string; type: EntryType; startDate: ISODate; endDate: ISODate; weekdays: number[]; hoursPerDay: number; employer: string }`
  - `interface AppState { version: 1; settings: { limitDays: number }; entries: Entry[] }`
  - `const COUNTED_TYPES: EntryType[]`, `const DEFAULT_LIMIT_DAYS = 140`
- Produces (`calc.ts`):
  - `entryDates(e: Entry): ISODate[]` — dates in range whose ISO weekday is in `e.weekdays`
  - `halvesByYear(entries: Entry[]): Map<number, number>` — counted types only, each date goes to its own year
  - `halvesInYear(entries: Entry[], year: number, upTo?: ISODate): number`
  - `type Level = 'green' | 'yellow' | 'red'`
  - `yearStatus(usedHalves: number, limitHalves: number): { usedHalves; limitHalves; remainingHalves: number; percent: number; level: Level }` — `percent` is `Math.floor(used*100/limit)`; `remainingHalves` may be negative
- Produces (`validate.ts`):
  - `type DraftError = 'bad-date' | 'end-before-start' | 'no-weekdays' | 'bad-hours' | 'no-matching-days'`
  - `validateEntry(e: Omit<Entry, 'id'>): DraftError[]`

- [ ] **Step 1: Write failing tests.** Fixture `BASE`: `work`, `2026-03-02` to `2026-04-29`, weekdays `[1,2,3,4,5]`, 8 h.
  - `entryDates(BASE).length` is 43; `halvesInYear([BASE], 2026)` is 86
  - **Year crossing:** entry `2026-12-28` to `2027-01-08`, Mon–Fri, 8 h → `halvesByYear` gives `2026: 8` and `2027: 12`
  - **Not counted:** the same range as `mandatory_internship` and as `university_assistant` gives an empty map
  - **Half-day entry:** Saturdays only (`[6]`), 3 h, over `2026-03-01` to `2026-03-31` → 5 Saturdays × 1 = 5 halves
  - `halvesInYear([BASE], 2026, '2026-03-31')` is 44 (Mar 2–31 has 22 weekdays)
  - **Range with no matching day:** `2026-07-04` to `2026-07-05` (Sat–Sun) with `[1,2,3,4,5]` → `entryDates` is `[]`
  - `yearStatus(86, 280)` → remaining 194, percent 30, `green`
  - Level boundaries with limit 280: used 195 → `green`, 196 → `yellow`, 252 → `yellow`, 253 → `red`
  - Exactly at limit: `yearStatus(280, 280).remainingHalves` is 0 and level `red`; `yearStatus(281, 280).remainingHalves` is -1
  - `validateEntry`: end before start → `['end-before-start']`; empty weekdays → includes `'no-weekdays'`; hours 0 → `'bad-hours'`; Sat–Sun range with Mon–Fri → `['no-matching-days']`; `startDate: '2026-02-30'` → `'bad-date'`; a good entry → `[]`
- [ ] **Step 2:** Run `npm test`, expect FAIL.
- [ ] **Step 3: Implement** the three modules. `validateEntry` reports `no-matching-days` only when all other checks pass.
- [ ] **Step 4:** Run `npm test`, expect PASS.
- [ ] **Step 5:** Commit `feat: entry model, validation and yearly status`.

---

### Task 4: Forecast

**Files:**
- Create: `src/domain/forecast.ts`
- Test: `src/domain/forecast.test.ts`

**Interfaces:**
- Consumes: Task 2 (`dayOfYear`, `addDays`, `yearOf`, `parseISO`).
- Produces:
  - `type Forecast = {kind: 'exhausted'} | {kind: 'insufficient'} | {kind: 'none'} | {kind: 'beyond-year'} | {kind: 'date'; date: ISODate}`
  - `forecast(usedToDateHalves: number, remainingHalves: number, today: ISODate): Forecast`

Rule order: `remainingHalves <= 0` → `exhausted`; today before 1 March → `insufficient`; `usedToDateHalves === 0` → `none`; else pace = used / `dayOfYear(today)`, `daysLeft = ceil(remaining / pace)`, date = `addDays(today, daysLeft)`; next year → `beyond-year`.

- [ ] **Step 1: Write failing tests:**
  - `forecast(150, 130, '2026-05-01')` → `{kind: 'date', date: '2026-08-14'}`
  - `forecast(100, 180, '2026-07-01')` → `{kind: 'beyond-year'}`
  - `forecast(10, 270, '2026-02-28')` → `insufficient`; `forecast(10, 270, '2026-03-01')` is not `insufficient`
  - `forecast(0, 280, '2026-06-01')` → `none`
  - `forecast(280, 0, '2026-02-10')` → `exhausted` (checked before `insufficient`)
- [ ] **Step 2:** Run `npm test`, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: pace forecast`.

---

### Task 5: What-if simulation and warning thresholds

**Files:**
- Create: `src/domain/whatif.ts`
- Test: `src/domain/whatif.test.ts`

**Interfaces:**
- Consumes: Task 3 (`Entry`, `halvesByYear`, `entryDates`).
- Produces:
  - `interface YearImpact { year: number; beforeHalves: number; addedHalves: number; afterHalves: number; limitHalves: number; remainingAfterHalves: number; overByHalves: number }`
  - `simulate(entries: Entry[], draft: Omit<Entry, 'id'>, limitHalves: number, excludeId?: string): YearImpact[]` — one item per year in which the draft adds more than 0 half-days (sorted by year); `[]` for non-counted types or empty ranges; `excludeId` removes an existing entry first (used when editing)
  - `thresholdsCrossed(before: number, after: number, limit: number): { warn80: boolean; warn95: boolean; exceeded: boolean }` — integer maths: `warn80` = `before*100 < 80*limit && after*100 >= 80*limit`; `warn95` likewise; `exceeded` = `after > limit`

- [ ] **Step 1: Write failing tests.** `BASE` as in Task 3 (86 halves), draft `work` `2026-07-01`–`2026-09-30`, Mon–Fri, 8 h:
  - `simulate([BASE], draft, 280)` → one item `{year: 2026, beforeHalves: 86, addedHalves: 132, afterHalves: 218, limitHalves: 280, remainingAfterHalves: 62, overByHalves: 0}`
  - same with limit 200 → `overByHalves` 18, `remainingAfterHalves` -18
  - **Exactly at limit:** limit 218 → `overByHalves` 0 and `remainingAfterHalves` 0
  - Draft of type `mandatory_internship` → `[]`
  - Year crossing draft (`2026-12-28`–`2027-01-08`) → two items, years 2026 then 2027
  - `excludeId`: with `BASE` having id `'a'`, `simulate([BASE], draft, 280, 'a')` has `beforeHalves` 0
  - `thresholdsCrossed(200, 230, 280)` → `{warn80: true, warn95: false, exceeded: false}`; `(260, 270, 280)` → `{warn80: false, warn95: true, exceeded: false}`; `(270, 281, 280)` → `exceeded: true`; `(280, 280, 280)` → `exceeded: false`
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: what-if simulation and threshold detection`.

---

### Task 6: Storage, export and import

**Files:**
- Create: `src/storage/state.ts`
- Test: `src/storage/state.test.ts`

**Interfaces:**
- Consumes: Task 3 (`AppState`, `Entry`, `validateEntry`, `DEFAULT_LIMIT_DAYS`).
- Produces:
  - `const STORAGE_KEY = 'wocounter:v1'`
  - `emptyState(): AppState`
  - `loadState(storage: Pick<Storage, 'getItem'>): AppState` — never throws; missing, corrupt or invalid content yields `emptyState()`
  - `saveState(storage: Pick<Storage, 'setItem'>, state: AppState): boolean` — `false` if the storage throws
  - `serializeState(state: AppState): string` (pretty JSON)
  - `parseState(text: string): {ok: true; state: AppState} | {ok: false; error: string}` — checks `version === 1`, `limitDays` is an integer 1–366, every entry has a string `id` (unique), a valid `type`, and passes `validateEntry`
  - `exportFileName(today: ISODate): string` → `wocounter-YYYY-MM-DD.json`

- [ ] **Step 1: Write failing tests** (use a plain in-memory object as fake storage):
  - round trip: `parseState(serializeState(s))` returns `ok: true` and an equal state
  - `loadState` with `getItem` returning `'{not json'`, `null`, or `'{"version":2}'` → `emptyState()`; with `getItem` throwing → `emptyState()`
  - `saveState` returns `false` when `setItem` throws
  - `parseState` fails (`ok: false`) for: `'[]'`, wrong version, `limitDays: 0`, `limitDays: 1.5`, an entry with `endDate` before `startDate`, duplicate ids, unknown `type`
  - A failed import leaves a separately held state untouched (parse returns a new object, never mutates)
  - `exportFileName('2026-11-21')` is `'wocounter-2026-11-21.json'`
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: localStorage persistence and JSON export/import`.

---

### Task 7: i18n dictionary and app state hook

**Files:**
- Create: `src/i18n/en.ts`, `src/i18n/index.ts`, `src/hooks/useAppState.ts`
- Test: `src/i18n/index.test.ts`, `src/hooks/useAppState.test.tsx`

**Interfaces:**
- Consumes: Task 6 (`loadState`, `saveState`), Task 3 types.
- Produces:
  - `en` — a `const` object of all UI strings (keys camelCase), including every fixed copy item from Global Constraints, the four entry-type labels (`Regular work`, `Voluntary internship`, `Mandatory internship (part of your studies, not counted)`, `Student assistant at the university (not counted)`), and strings for the home screen, forecast, history, form, what-if, settings, import errors
  - `t(key: keyof typeof en, vars?: Record<string, string | number>): string` — replaces `{name}` placeholders
  - `useAppState(storage?: Storage)` returning `{ state: AppState; saveFailed: boolean; addEntry(e: Omit<Entry,'id'>): void; updateEntry(e: Entry): void; deleteEntry(id: string): void; setLimitDays(n: number): void; replaceState(s: AppState): void }`; every mutation saves immediately via `saveState`; `saveFailed` becomes `true` when saving fails. New ids come from `crypto.randomUUID()` with a fallback.

- [ ] **Step 1: Write failing tests:** `t('overLimit', {n: 3})` equals "This would exceed your limit by 3 days. You need consent from the Ausländerbehörde."; unknown placeholder values are left as `{x}`; the disclaimer string equals the fixed copy exactly. Hook test with an in-memory storage: `addEntry` then a fresh hook on the same storage shows the entry; a storage whose `setItem` throws sets `saveFailed` to `true` and keeps the entry in memory.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: english dictionary and app state hook`.

---

### Task 8: Home panel (ring, tiles, forecast, disclaimer)

**Files:**
- Create: `src/components/Ring.tsx`, `src/components/ProgressBar.tsx`, `src/components/Disclaimer.tsx`, `src/components/HomePanel.tsx`, `src/styles.css`
- Test: `src/components/HomePanel.test.tsx`

**Interfaces:**
- Consumes: Tasks 3, 4, 7.
- Produces:
  - `Ring({usedHalves, limitHalves, level})` — SVG circle, stroke colour from CSS variables `--green #1f9d55`, `--yellow #e0a200`, `--red #d64545`, remaining days number in the middle
  - `ProgressBar({usedHalves, addedHalves?, limitHalves})` — fill for used, a second segment for `addedHalves` (yellow, or red where it passes the limit), markers at 80% and 95%; used by Task 10
  - `Disclaimer()` — shows the fixed copy permanently; on a phone it is collapsed to its first sentence with a "Read more" toggle
  - `HomePanel({entries, limitDays, today, onAdd})` — shows "{n} full days left", "({h} half-days)", tiles used / left / limit (in full days), the forecast text, and an "Add entry" button

- [ ] **Step 1: Write failing tests** with `BASE` (86 halves), limit 140, today `2026-06-15`:
  - renders "97" and "(194 half-days)" and tiles "43", "97", "140"
  - limit 140 with used exactly 280 halves → shows "0" left and not the over-limit text; used 282 halves → shows the red over-limit state "Over the limit by 1 day"
  - `limitDays` lowered to 30 with `BASE` → over-limit state
  - `today` `2026-02-10` → shows "Not enough data for a forecast"
  - the disclaimer text is in the document
  - clicking "Add entry" calls `onAdd`
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement components and mobile-first CSS. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: home panel with ring, tiles and forecast`.

---

### Task 9: Entry form and history list

**Files:**
- Create: `src/components/WeekdayPicker.tsx`, `src/components/EntryForm.tsx`, `src/components/HistoryList.tsx`
- Test: `src/components/EntryForm.test.tsx`, `src/components/HistoryList.test.tsx`

**Interfaces:**
- Consumes: Tasks 3, 5, 7, 8 (`ProgressBar` is not needed here).
- Produces:
  - `WeekdayPicker({value: number[], onChange})` — seven toggle buttons M T W T F S S
  - `EntryForm({initial?: Entry; entries: Entry[]; limitHalves: number; onSave(e: Omit<Entry,'id'> & {id?: string}): void; onCancel(): void})` — fields: type select, start date, end date (defaults to start; same date = single day), weekday picker (default Mon–Fri), hours per day (default 8, step 0.5, shows "= half-day" or "= full day"), employer text. Shows live validation errors from `validateEntry` and, via `simulate` (with `excludeId` when editing), the impact text: yellow note when 80%/95% is crossed, red `overLimit` message when exceeded. Saving is allowed even when it exceeds the limit; saving is disabled while `validateEntry` returns errors. The form shows the self-employment hint.
  - `HistoryList({entries, onEdit(id), onDelete(id)})` — entries grouped by the month of `startDate`, newest first; each row: type label, "counts / not counted" tag, employer, date range, weekdays, hours, and its total cost in full days (0 for not counted); delete asks `window.confirm`.

- [ ] **Step 1: Write failing tests:**
  - EntryForm: Saturday–Sunday range with Mon–Fri selected → save button disabled and the "no matching days" message is shown; end before start → disabled; hours 4 shows "half-day", 4.5 shows "full day"; a valid entry calls `onSave` with `weekdays: [1,2,3,4,5]`, `hoursPerDay: 8`
  - EntryForm: with `BASE` in `entries` and limit 280, a Mon–Fri, 8 h range `2026-05-04`–`2026-09-18` (100 working days = 200 halves, 86 + 200 = 286) shows exactly "This would exceed your limit by 3 days. You need consent from the Ausländerbehörde." and the Save button stays enabled
  - HistoryList: two entries in different months render under two month headings, newest first; a `university_assistant` row shows "not counted" and "0"; delete with `confirm` returning false does not call `onDelete`
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: entry form and history list`.

---

### Task 10: What-if panel

**Files:**
- Create: `src/components/WhatIfPanel.tsx`
- Test: `src/components/WhatIfPanel.test.tsx`

**Interfaces:**
- Consumes: Tasks 5, 8 (`ProgressBar`), 9 (`WeekdayPicker`), 7.
- Produces: `WhatIfPanel({entries, limitHalves, onSaveAsEntry(draft: Omit<Entry,'id'>): void})` — fields: type (only "Regular work" or "Voluntary internship"), from–to, weekday picker (default Mon–Fri), hours per day. Below, per affected year (from `simulate`): the "now → after" `ProgressBar`, "{n} working days added", and a result box: green/yellow "Fits ✓ {m} full days left after", or red with the `overLimit` copy. Includes a "Save as entry" button, disabled while `validateEntry` has errors.

- [ ] **Step 1: Write failing tests** with `BASE` and limit 280: entering `2026-07-01`–`2026-09-30`, Mon–Fri, 8 h shows "66 working days", "Fits" and "31 full days left"; the same input with limit 200 shows the over-limit message with "9 days"; a draft crossing New Year shows two year sections; with no valid range no result box is shown; "Save as entry" calls `onSaveAsEntry` with the entered values.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: what-if panel`.

---

### Task 11: Settings, export and import UI

**Files:**
- Create: `src/components/SettingsDialog.tsx`
- Test: `src/components/SettingsDialog.test.tsx`

**Interfaces:**
- Consumes: Task 6 (`serializeState`, `parseState`, `exportFileName`), Task 7.
- Produces: `SettingsDialog({state, onSetLimit(n: number): void, onImport(s: AppState): void, onClose(): void})` — limit field in full days (shows "= {n} half-days", rejects non-integers and values outside 1–366 with an error and does not call `onSetLimit`), an "Export JSON" button that downloads the file named by `exportFileName(todayISO())`, an "Import JSON" file input that parses the file and, on success, asks `window.confirm("Replace all current data?")` before calling `onImport`; on failure shows the parse error and does not call `onImport`. Also shows the self-employment hint.

- [ ] **Step 1: Write failing tests:** limit `0`, `141.5` and `400` show an error and do not call `onSetLimit`; `150` calls it with 150; importing a file with invalid JSON shows an error and `onImport` is not called; importing a valid file with `confirm` returning false does not call `onImport`; with `confirm` returning true it calls `onImport` with the parsed state.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement (download via a temporary object URL and an anchor). **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: settings dialog with export and import`.

---

### Task 12: App shell, responsive layout and final build

**Files:**
- Modify: `src/App.tsx`, `src/main.tsx`, `src/styles.css`
- Create: `README.md`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: everything above.
- Produces: `App()` wiring `useAppState`, `todayISO()`, `HomePanel`, `HistoryList`, `WhatIfPanel`, `EntryForm` (shown as a modal sheet for add/edit), `SettingsDialog` (gear button in the header) and the permanent `Disclaimer`. Layout: below 880 px width, one view at a time with a bottom navigation Home / History / What if; at 880 px and above, two columns — `HomePanel` fixed on the left, tabs History / What if on the right. A banner "Could not save to this browser. Export your data." appears when `saveFailed` is true. `HomePanel` shows the current calendar year from `today`.

- [ ] **Step 1: Write failing tests** (`App.test.tsx`, in-memory storage): adding an entry through the form updates the "full days left" number on the home panel; deleting it restores the number; with an empty storage the home panel shows "140" full days left, "(280 half-days)" and the empty-history message; when `setItem` throws, the save-failed banner is visible.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement the shell and CSS (mobile-first; one `@media (min-width: 880px)` block). **Step 4:** Run the full suite `npm test`, expect all PASS.
- [ ] **Step 5: Final verification.** Run `npm run build`; expect a single `dist/index.html`, `grep -c '<script src' dist/index.html` → `0`, and `grep -c 'href="http' dist/index.html` → `0`. Open the file in a browser (phone width and desktop width) and check: add an entry, run a what-if, export then import, reload and see the data persist.
- [ ] **Step 6:** `README.md` (3–5 lines): what the app is, `npm install`, `npm run dev`, `npm run build`, and how to publish `dist/index.html` on GitHub Pages. Commit `feat: app shell, responsive layout and docs`.
