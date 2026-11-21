# Work-Day Tracker

A small web app for non-EU students in Germany who work on a §16b residence permit. It counts the days you have worked this year and shows how many you have left before you hit the yearly limit (140 full days by default).

It runs entirely in your browser. There is no server and no account. Your entries stay in `localStorage`, and you can export them as JSON.

![Home screen with the ring showing 40 of 140 days left, a history list on the right](docs/screenshots/home-desktop.png)

## Why it exists

Students on this permit may work a limited number of days per calendar year, and most students count them in their heads or in a spreadsheet. The question that matters comes before a shift or an internship starts: if I take this, how many days do I have left? The "What if" panel answers that without saving anything.

This is a personal log, not legal advice. Your real limit is written in the supplement to your residence permit, and you and your employer are responsible for staying within it. If in doubt, ask the International Office or the Ausländerbehörde.

## Features

- Home screen with days left, used/left/limit tiles, a colour-coded ring (green under 70%, yellow 70–90%, red above 90%) and a forecast of when the limit runs out at your current pace.
- Entries stored as date ranges with chosen weekdays and hours per day, so a three-month part-time job is one entry, not sixty.
- Half-day counting: up to 4 hours is half a day, more than 4 hours is a full day.
- A "What if" panel that shows your count before and after a planned period.
- Warnings at 80% and 95% of the limit and when you would go over it. Saving is never blocked, because the log is your real record.
- History grouped by month, with edit and delete.
- Configurable yearly limit, JSON export and import.
- Layout for phones (bottom navigation) and desktops (ring on the left, tabs on the right).

## Screenshots

| What if | Add entry |
| --- | --- |
| ![What if panel with a planned period in December](docs/screenshots/what-if.png) | ![Add entry form warning that the entry passes 80% of the limit](docs/screenshots/entry-form.png) |

| Settings | Phone |
| --- | --- |
| ![Settings dialog](docs/screenshots/settings.png) | <img src="docs/screenshots/home-mobile.png" width="260" alt="Home screen on a phone"> |

The screenshots use demo data, not real entries.

## How days are counted

- The limit is per calendar year and the counter restarts on 1 January. Each worked date belongs to its own year, so a range that crosses New Year is split.
- Regular work and voluntary internships count. Mandatory internships (part of your studies) and student-assistant jobs at the university do not.
- Public holidays are not known to the app. Pick the weekdays that apply, or split the range around the holiday.
- Self-employment and freelance work need a separate permit and are not tracked.

## Run it

You need Node.js and npm.

```sh
npm install
npm run dev        # dev server with hot reload
npm test           # unit and component tests (Vitest)
npm run build      # type check, then build dist/index.html
```

`npm run build` produces a single self-contained `dist/index.html`. You can open it by double-clicking, send it to a classmate, or host it anywhere that serves static files.

### Publish on GitHub Pages

Push `dist/index.html` as `index.html` to a `gh-pages` branch (or a `docs/` folder) and enable Pages for it.

### Regenerate the screenshots

```sh
npx playwright install chromium   # once
npm run screenshots
```

The script builds the app, opens `dist/index.html` in headless Chromium with demo data in `localStorage`, and writes the PNGs to `docs/screenshots/`. The demo entries and the viewport sizes are at the top of `scripts/screenshots.mjs`.

## Project layout

```
src/domain/      counting, forecast, what-if and entry validation (plain TypeScript, no React)
src/storage/     serialisation and import/export parsing
src/hooks/       useAppState, the single holder of app state
src/components/  React UI
src/i18n/        all user-facing strings (English only for now)
scripts/         screenshot generator
docs/            design spec and implementation plan
```

The domain layer works on `YYYY-MM-DD` strings and does not depend on time zones. If localStorage is unavailable the app falls back to in-memory storage and shows a warning. If stored data cannot be read, a copy is kept under `wocounter:v1:backup` before anything is overwritten.

The full design and the reasoning behind the rules are in [`docs/superpowers/specs/2026-11-21-wocounter-design.md`](docs/superpowers/specs/2026-11-21-wocounter-design.md).

## Stack

Vite, React, TypeScript, Vitest with Testing Library, and `vite-plugin-singlefile` for the one-file build.

## License

[MIT](LICENSE)
