---
title: Preferred stack
description: "The libraries every new web app starts from: React, Vite, TanStack Router, Query and Table, shadcn/ui, Tailwind, Lucide and Recharts."
sidebar:
  order: 1
---

Every new web app starts from this stack. The [starter kit](/fabric/building/starter-kit/) wires it up.

| Library | What it does here |
| --- | --- |
| [React](https://react.dev) | The UI library. |
| [Vite](https://vite.dev) | Dev server and build. |
| [TanStack Router](https://tanstack.com/router) | Type-safe routing, with search params as typed state, so every page can be shared as a link (rule 8). |
| [TanStack Query](https://tanstack.com/query) | All data loading, used the plain way (see the [frontend and UX rules](/fabric/rules/frontend-ux-rules/)). |
| [TanStack Table](https://tanstack.com/table) | The [table view](/fabric/components/table-view/), with sorting, paging and filters run on the server. |
| [shadcn/ui](https://ui.shadcn.com) | The components, copied into the app and themed by the tokens. Includes the AI Elements for chat. |
| [Tailwind CSS](https://tailwindcss.com) | Styling, with the [design tokens](/fabric/foundations/tokens/) as its theme. |
| [Lucide](https://lucide.dev) | Icons: simple, single-colour line icons, shadcn's default. |
| [Recharts](https://recharts.org) | Charts, through shadcn's chart component. |

Two more come in through the shadcn CLI when a screen needs them:

- [ReUI](https://reui.io) for the [board](/fabric/components/board/), [Gantt chart](/fabric/components/gantt/), [calendar](/fabric/components/calendar/) and [table editor](/fabric/components/table-editor/). Add its registry to `components.json`: `"registries": { "@reui": "https://reui.io/r/{name}.json" }`, then `npx shadcn@latest add @reui/kanban`.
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

The shadcn/ui style is `base-nova`, built on Base UI, because ReUI's components are built on Base UI too.
