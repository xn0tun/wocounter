// Takes the README screenshots from the built app with demo data.
// Usage: npm run screenshots   (builds first, writes to docs/screenshots/)
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const page_url = pathToFileURL(resolve('dist/index.html')).href
const out = (name) => `docs/screenshots/${name}.png`

const demo = {
  version: 1,
  settings: { limitDays: 140 },
  entries: [
    { id: 'a', type: 'work', startDate: '2026-01-12', endDate: '2026-02-27', weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'Campus Cafe' },
    { id: 'b', type: 'work', startDate: '2026-04-07', endDate: '2026-06-25', weekdays: [2, 4], hoursPerDay: 4, employer: 'Campus Cafe' },
    { id: 'c', type: 'voluntary_internship', startDate: '2026-07-06', endDate: '2026-07-31', weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'Northwind GmbH' },
    { id: 'd', type: 'mandatory_internship', startDate: '2026-03-02', endDate: '2026-03-13', weekdays: [1, 2, 3, 4, 5], hoursPerDay: 8, employer: 'Uni Praktikum' },
    { id: 'e', type: 'work', startDate: '2026-09-07', endDate: '2026-11-20', weekdays: [1, 3, 5], hoursPerDay: 6, employer: 'Campus Cafe' },
  ],
}

const browser = await chromium.launch()
const open = async (viewport) => {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'en-US' })
  const page = await ctx.newPage()
  await page.addInitScript((s) => localStorage.setItem('wocounter:v1', JSON.stringify(s)), demo)
  await page.goto(page_url)
  return page
}

const desktop = await open({ width: 1200, height: 1100 })
await desktop.screenshot({ path: out('home-desktop') })
await desktop.getByRole('button', { name: 'Add entry' }).first().click()
await desktop.getByLabel('From', { exact: true }).fill('2026-12-01')
await desktop.getByLabel('To', { exact: true }).fill('2026-12-18')
await desktop.screenshot({ path: out('entry-form') })
await desktop.keyboard.press('Escape')
await desktop.getByRole('button', { name: 'What if' }).first().click()
await desktop.getByLabel('From', { exact: true }).fill('2026-12-01')
await desktop.getByLabel('To', { exact: true }).fill('2026-12-18')
await desktop.screenshot({ path: out('what-if') })
await desktop.getByRole('button', { name: 'Settings' }).click()
await desktop.screenshot({ path: out('settings') })

const mobile = await open({ width: 390, height: 844 })
await mobile.screenshot({ path: out('home-mobile'), fullPage: true })

await browser.close()
