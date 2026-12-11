---
title: Starter kit
description: "A runnable template a new project copies: Vite, React, TanStack Router and Query, shadcn/ui, Tailwind, the tokens, the app shell and the tests."
sidebar:
  order: 3
---

The starter kit is the [`starter-kit/`](https://github.com/mvhenten/fabric/tree/main/starter-kit) directory of the Fabric repository. A new project copies it and starts from there.

It holds:

- Vite, React and TypeScript.
- TanStack Router, with the search kept in the URL so a link opens what the user sees (rule 8).
- TanStack Query, with the app-wide defaults: no refetch on focus or reconnect, no automatic retry.
- shadcn/ui in the `base-nova` style, on Base UI, so ReUI's components fit in.
- Tailwind with the [design tokens](/fabric/foundations/tokens/) in `src/styles/tokens.css`, and the light, dark and system themes.
- The [app shell](/fabric/components/app-shell/): a sidebar that collapses to icons, a top bar with search, notifications and the account menu, a floating tab bar on phones, page headers with breadcrumbs, and the [right-hand panel](/fabric/components/right-hand-panel/).
- Three sample pages: a dashboard, a searchable list that opens items in the right-hand panel, and settings.
- The [test setup](/fabric/building/testing/): node:test for logic, Playwright on a desktop and a phone viewport.

## Copy it

```sh
npx degit mvhenten/fabric/starter-kit my-app
cd my-app
npm install
npm run dev
```

Or copy the directory by hand. Then:

```sh
npm test                         # node:test
npx playwright install chromium  # once per machine
npm run test:e2e                 # Playwright
npm run build                    # type-check and build
```

Node 22.18 or later runs the `.ts` tests without a build step.

## Make it yours

- Add top-level sections to `SECTIONS` in `src/components/shell.tsx`, and their routes in `src/router.tsx`.
- Replace `src/api.ts` with your API client. Pages reach data only through TanStack Query.
- Add components with `npx shadcn@latest add <name>`. For ReUI's board, Gantt chart, calendar and data grid, add `"@reui": "https://reui.io/r/{name}.json"` under `registries` in `components.json` first.
- Keep `src/styles/tokens.css` in step with the design system's copy.
