---
title: Fabric
description: What Fabric is, what it holds, and how people and agents read it.
---

Fabric is Matthijs's design system. It holds the design tokens, the UI rules, one page per component with a live sample, the preferred stack, how we test, and a starter kit for new projects.

## For agents

Every page is plain markdown too: add `.md` to its path, for example [/components/wizard.md](/components/wizard.md). The index of every page, with one line on what each holds, is [/llms.txt](/llms.txt). Read the index first, then only the pages the task needs. A page's markdown inlines the source of its live sample.

## What's here

- **Foundations:** the [design tokens](/foundations/tokens/): colour, type, spacing, radius, and the light and dark themes. They come from the recall dashboard.
- **Rules and patterns:** the [UI tenets and rules](/rules/ui-tenets/), [phones and tablets](/rules/phones-and-tablets/), [layouts](/rules/layouts/), [inline documentation](/rules/inline-documentation/), [collapsible, resizable panes](/rules/resizable-panes/), [no decorative separators](/rules/no-decorative-separators/), [the sidebar owns the left edge](/rules/sidebar-owns-left-edge/) and the [frontend and UX rules](/rules/frontend-ux-rules/).
- **Components:** one page per component the tenets name, from the [app shell](/components/app-shell/) to [selection](/components/selection/). Each has a live sample built on shadcn/ui, Tailwind, ReUI and AI Elements.
- **Demos:** whole apps built from these parts: the [agent super harness](/demos/agent-super-harness/), the [agent sandbox runtime](/demos/agent-sandbox-runtime/), [email and calendar](/demos/email-calendar/) and the [task board](/demos/task-board/).
- **Building:** the [preferred stack](/building/stack/), [testing](/building/testing/) and the [starter kit](/building/starter-kit/).

Where the recall dashboard and the tenets disagree, the tenets win.

## Source

The site is built from markdown in [github.com/mvhenten/fabric](https://github.com/mvhenten/fabric), under `src/content/docs`. The live samples are in `src/demos`, and the starter kit is in `starter-kit/`.
