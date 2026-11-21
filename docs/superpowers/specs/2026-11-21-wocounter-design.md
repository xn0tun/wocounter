# Work-Day Tracker for non-EU students (§16b) — Design

Date: 2026-11-21. Status: written from the brainstorming conversation; the user moved on to planning without a separate approval round.

## Intent

A non-EU student in Germany with a residence permit under §16b may work a limited number of days per calendar year. Most students track this in their head. The app answers one question: "How many days do I have left, and what happens if I take this shift or internship?" The decision is made before the work starts, so the "What if" mode is the most important feature.

Audience: the author and classmates first, then any non-EU student in Germany. Phone first, desktop must also work.

## Rules baked in

- Default limit: 140 full days = 280 half-days per calendar year. The limit is configurable (integer full days, 1–366); the real limit is written in the supplement to the residence permit.
- A day with up to 4 hours (inclusive) is a half-day (1 unit). More than 4 hours is a full day (2 units). All counting is in half-days.
- The counter is per calendar year; on 1 January it starts from zero. Every worked date is assigned to its own year.
- Entry types: `work` (counts), `voluntary_internship` (counts, paid or not), `mandatory_internship` (does not count), `university_assistant` (does not count).
- Vacation-period rule (2.5 days per week), self-employment and freelance: not computed in v1. Self-employment is mentioned only in a hint ("needs a separate permit").

## Goals

- Home screen: remaining full days (with half-days in brackets), used/left/limit tiles, ring with colour (green below 70%, yellow 70–90%, red above 90%), pace forecast.
- Add/edit/delete entries; history grouped by month.
- "What if": enter a planned period, see before → after on a bar and whether it fits.
- Warnings at 80% and 95%; over-limit message: "This would exceed your limit by N days. You need consent from the Ausländerbehörde."
- Permanent disclaimer at the bottom.
- Export/import all data as JSON.

## Non-goals and anti-goals

- No accounts, no backend, no analytics. Data lives only in the browser's localStorage.
- No holiday calendar: public holidays are skipped by the user (by choosing weekdays or splitting a range).
- No editing of a single day inside a range in v1: the user splits the entry.
- No year switcher in v1: the home screen always shows the current calendar year. The What-if panel and entry form show the impact per affected year.
- No Russian UI in v1 (English only), but all strings come from one dictionary so a second language can be added later.
- Anti-goal: telling the user they are "legally fine". The app is a personal log, never a legal verdict.

## Decisions

- Stack (user's choice): Vite + React + TypeScript, Vitest for tests. `vite-plugin-singlefile` produces one self-contained `dist/index.html` (open by double click, send to classmates, or host on GitHub Pages).
- Entries are stored as ranges: `{id, type, startDate, endDate, weekdays (ISO 1=Mon..7=Sun), hoursPerDay, employer}`. Counted days are computed from the range at display time, so editing and deleting stay simple.
- Day logic is pure TypeScript with no React and no `Date` timezone dependence (dates are `YYYY-MM-DD` strings).
- Forecast: pace = half-days used up to today / day-of-year of today. Before 1 March: "Not enough data for a forecast". Without any usage: "No work logged yet". If the projected date falls in the next year: "The limit should last until the end of the year".
- Saving an entry that crosses 80%, 95% or the limit is allowed but shown with a clear message (it is the user's real record, not a gate).
- Layout (chosen by the user from mockups): home = ring with used/left/limit tiles; What-if = form with a live "now → after" bar and result box. Desktop: left column always shows the ring; right column has tabs History / What if. Phone: bottom navigation.
- Disclaimer text (fixed copy): "This is a personal tracking tool, not legal advice. Your real limit is written in the supplement to your residence permit. Both you and your employer are responsible for staying within the limit. If in doubt, ask the International Office or the Ausländerbehörde."

## Left to the builder

Exact CSS values, icons, animation, file/module names beyond the plan, and small copy not fixed above.
