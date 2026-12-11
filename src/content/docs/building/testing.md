---
title: Testing
description: "node:test for logic and Playwright for browser behaviour, with no Vitest; what node:test can and can't do with TSX and the DOM."
sidebar:
  order: 2
---

Matthijs prefers the test runner built into Node.js over Vitest. We use two tools:

- **`node:test`** for logic: formatting, parsing, selection rules, query keys, anything in a plain `.ts` file.
- **Playwright** for browser behaviour: the shell, panels, forms, drag and drop, themes, phone layouts.

We don't use Vitest. The [starter kit](/fabric/building/starter-kit/) ships with both tools set up.

## What node:test does with TypeScript

Node runs `.ts` files as they are, with no build step and no loader. It strips the types and runs what is left. This is on by default from Node 22.18 and 23.6. The checks below ran on Node 26.13.1.

Three things follow from how Node strips types:

- Import with the real extension: `import { describeChange } from "./format.ts"`. Vite reads these imports too, so app code and tests share them. Set `allowImportingTsExtensions` in `tsconfig.json`.
- Only syntax that can be erased works. Enums, namespaces and constructor parameter properties fail. Set `erasableSyntaxOnly` so the type checker catches them first.
- Node does not check types. `tsc -b` in the build does that.

`node --test "src/**/*.test.ts"` finds and runs the tests. The glob is quoted so Node expands it, not the shell.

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

Node strips types, but it does not transform JSX. A `.tsx` test fails before it starts:

```
TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".tsx"
```

Node has no DOM either: there is no `document` or `window`.

Both can be added, and we checked that it works. A loader such as `tsx` compiles JSX (`node --import tsx --test`). `@happy-dom/global-registrator` puts a fake DOM on the global object; register it before React DOM loads, so the test imports React DOM and Testing Library with `await import()` after the call. With `@testing-library/react`, a render-and-find test then passes.

We still don't test components that way. A fake DOM has no layout, so sizes and positions read as zero. It has no real pointer events, so drag and drop (ReUI's board and Gantt) and Base UI's positioned popups don't behave as they do in a browser. It doesn't apply Tailwind's CSS, media queries or container queries, so it can't see the phone layout or the dark theme. Those are the behaviours that break, and only a browser shows them.

So the rule is simple. Keep logic out of components, in `.ts` files, and test it with node:test. Test what the user sees and does in a real browser with Playwright.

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

Find elements by role and accessible name, the way a person and a screen reader do. That also checks rule 9, accessibility:

```ts
test("the search lives in the link, and an item opens in the right-hand panel", async ({ page }) => {
  await page.goto("/projects")
  await page.getByLabel("Search projects").fill("search")
  await expect(page).toHaveURL(/q=search/)
  await page.getByRole("button", { name: /Search cleanup/ }).click()
  await expect(page.getByRole("complementary", { name: "Search cleanup" })).toBeVisible()
})
```

Playwright also has component testing, but it is still marked experimental and brings its own build. Tests against the running app cover the same ground without it.

## Commands

| Command | What it runs |
| --- | --- |
| `npm test` | `node --test "src/**/*.test.ts"` |
| `npx playwright install chromium` | Downloads the browser, once per machine |
| `npm run test:e2e` | `playwright test` |
| `npm run build` | `tsc -b && vite build`, which checks the types |
