---
title: Testing
description: "node:test for logic and Playwright for browser behaviour, with no Vitest; what node:test can and can't do with TSX and the DOM."
sidebar:
  order: 2
---

- Use `node:test` for logic in plain `.ts` files, such as formatting, parsing, selection and query keys. Keep this logic outside React components.
- **Playwright** for browser behaviour: the shell, panels, forms, drag and drop, themes, phone layouts.

The [starter kit](/building/starter-kit/) ships with both set up.

## What node:test does with TypeScript

Node strips the types from a `.ts` file and runs it, with no build step or loader. This is on by default from Node 22.18 and 23.6.

- Import with the real extension: `import { describeChange } from "./format.ts"`. Vite reads these imports too, so app code and tests share them. Set `allowImportingTsExtensions` in `tsconfig.json`.
- Only erasable syntax works. Enums, namespaces and constructor parameter properties fail. Set `erasableSyntaxOnly` so the type checker catches them first.
- Node does not check types. `tsc -b` in the build does.

`node --test "src/**/*.test.ts"` finds and runs the tests. The quotes let Node expand the glob.

```ts
// src/lib/format.test.ts
import assert from "node:assert/strict"
import { test } from "node:test"

import { describeChange } from "./format.ts"

test("describeChange says how a number moved", () => {
  assert.equal(describeChange(42, 36, "month", "en"), "6 more than last month")
})
```

## What node:test can't do on its own: TSX and the DOM

Node does not transform JSX, so a `.tsx` test fails before it starts:

```
TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".tsx"
```

Node has no DOM either: no `document` and no `window`.

We still don't test components that way. A fake DOM has no layout, so sizes and positions read as zero. It has no real pointer events, so drag and drop (ReUI's board and Gantt) and Base UI's positioned popups act differently than in a browser. It skips Tailwind's CSS, media queries and container queries, so it can't see the phone layout or the dark theme. Only a browser shows the behaviours that break.

## Playwright

Playwright starts the dev server and runs each test on a desktop and a phone viewport. The starter kit's `playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:5173" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "npm run dev -- --port 5173 --strictPort", url: "http://localhost:5173", reuseExistingServer: true },
})
```

Find controls by role and accessible name so the test verifies the control can be found by the name users hear:

```ts
test("the search lives in the link, and an item opens in the right-hand panel", async ({ page }) => {
  await page.goto("/projects")
  await page.getByLabel("Search projects").fill("search")
  await expect(page).toHaveURL(/q=search/)
  await page.getByRole("button", { name: /Search cleanup/ }).click()
  await expect(page.getByRole("complementary", { name: "Search cleanup" })).toBeVisible()
})
```

## Commands

| Command | What it runs |
| --- | --- |
| `npm test` | `node --test "src/**/*.test.ts"` |
| `npx playwright install chromium` | Downloads the browser, once per machine |
| `npm run test:e2e` | `playwright test` |
| `npm run build` | `tsc -b && vite build`, which checks the types |
