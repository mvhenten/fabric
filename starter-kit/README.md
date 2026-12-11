# Starter kit

A new web app on the Fabric design system: Vite, React, TanStack Router and Query, shadcn/ui, Tailwind, the Fabric tokens, the app shell with its sidebar and top bar, and the test setup.

Docs: https://fabric.technischepartij.nl/building/starter-kit/

## Use it

Copy this directory into a new repository, then:

```sh
npm install
npm run dev          # http://localhost:5173
npm test             # node:test, for logic in src/**/*.test.ts
npx playwright install chromium
npm run test:e2e     # Playwright, for browser behaviour in e2e/
npm run build        # type-check and build into dist/
```

Node 22.18 or later runs the `.ts` tests without a build step.

## What's where

- `src/styles/tokens.css`: the Fabric design tokens. Keep it in step with the copy in the design system.
- `src/components/shell.tsx`: the app shell. Add top-level sections to `SECTIONS`.
- `src/components/right-panel.tsx`: the right-hand panel.
- `src/components/page-header.tsx`: the page title and breadcrumbs.
- `src/router.tsx`: the routes.
- `src/main.tsx`: TanStack Query with the app-wide defaults.
- `src/api.ts`: a stand-in API. Replace it.
- `src/lib/`: plain logic, with its node:test tests beside it.
- `e2e/`: Playwright tests, run on a desktop and a phone viewport.

Add components with the shadcn CLI: `npx shadcn@latest add select`. For ReUI's board, Gantt, calendar and data grid, first add `"@reui": "https://reui.io/r/{name}.json"` under `registries` in `components.json`.
