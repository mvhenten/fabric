---
title: Preferred stack
description: "The libraries every new web app starts from: React, Vite, TanStack Router, Query and Table, shadcn/ui, Tailwind, Lucide and Recharts."
sidebar:
  order: 1
---

Documentation sites start from the [docs kit](/building/docs-kit/) on Starlight. Apps start from the [starter kit](/building/starter-kit/).

The starter kit configures React, Vite, TanStack Router, TanStack Query, shadcn/ui and Tailwind.

| Library | What it does here |
| --- | --- |
| [React](https://react.dev) | The UI library. |
| [Vite](https://vite.dev) | Dev server and build. |
| [TanStack Router](https://tanstack.com/router) | Type-safe routing, with search params as typed state. |
| [TanStack Query](https://tanstack.com/query) | Data loading and caching. See [Frontend and UX rules](/rules/frontend-ux-rules/#data-loading). |
| [TanStack Table](https://tanstack.com/table) | The [table view](/components/table-view/), with sorting, paging and filters run on the server. |
| [shadcn/ui](https://ui.shadcn.com) | The components, copied into the app and themed by the tokens, with the AI Elements for chat. |
| [Tailwind CSS](https://tailwindcss.com) | Styling, with the [design tokens](/foundations/tokens/) as its theme. |
| [Lucide](https://lucide.dev) | Single-colour line icons, shadcn's default. |
| [Recharts](https://recharts.org) | Charts, through shadcn's chart component. |

Three more come in through the shadcn CLI when a screen needs them:

- [ReUI](https://reui.io) for the [board](/components/board/), [Gantt chart](/components/gantt/), [calendar](/components/calendar/) and [table editor](/components/table-editor/). Add its registry to `components.json`: `"registries": { "@reui": "https://reui.io/r/{name}.json" }`, then `npx shadcn@latest add @reui/kanban`.
- Fabric's own components, such as [ThreeColumn](/rules/layouts/), the [wizard](/components/wizard/), PasswordInput, ConfirmAction, [Markdown and Fold](/components/chat/#markdown), the phone gestures and the calendar with its year view. The [starter kit](/building/starter-kit/)'s `components.json` names Fabric's registry, `"@fabric": "https://fabric.technischepartij.nl/r/{name}.json"`; add it next to ReUI's in any other app. These components need the [design tokens](/foundations/tokens/) first, which the starter kit already has. In any other app, copy [`tokens.css`](https://github.com/mvhenten/fabric/blob/main/starter-kit/src/styles/tokens.css) into `src/styles/` and import it from the main stylesheet after Tailwind. It defines the `desktop:` variant, the `--fabric-*` colours and the `safe-area-frame` utility. Without it, ThreeColumn's desktop layout and resize handle stay hidden at every width. Then run `npx shadcn@latest add @fabric/three-column @fabric/wizard @fabric/password-input @fabric/confirm-action @fabric/markdown @fabric/fold @fabric/swipeable-row @fabric/pull-to-refresh @fabric/use-long-press @fabric/use-swipe-navigation @fabric/event-calendar`. Each brings the packages and the components it needs. `registry.json` lists them.
- AI Elements, the chat components inside shadcn/ui: `npx shadcn@latest add message bubble message-scroller`.

## App-wide defaults

TanStack Query runs with no refetch on window focus or reconnect, and no automatic retry:

```ts
new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false },
    mutations: { retry: false },
  },
})
```

The shadcn/ui style is `base-nova`, built on Base UI like ReUI's components.
