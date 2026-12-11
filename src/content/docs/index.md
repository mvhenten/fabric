---
title: Fabric
description: What Fabric is, what it holds, and how people and agents read it.
---

Fabric is Matthijs's design system. It holds the design tokens, the UI rules, one page per component with a live sample, the preferred stack, how we test, and a starter kit for new projects.

## For agents

Every page is plain markdown too: add `.md` to its path, for example [/fabric/components/wizard.md](/fabric/components/wizard.md). The index of every page, with one line on what each holds, is [/fabric/llms.txt](/fabric/llms.txt). Read the index first, then only the pages the task needs. A page's markdown inlines the source of its live sample.

## What's here

- **Foundations:** the [design tokens](/fabric/foundations/tokens/): colour, type, spacing, radius, and the light and dark themes. They come from the recall dashboard.
- **Rules and patterns:** the [UI tenets and rules](/fabric/rules/ui-tenets/), [phones and tablets](/fabric/rules/phones-and-tablets/), [layouts](/fabric/rules/layouts/) and the [frontend and UX rules](/fabric/rules/frontend-ux-rules/).
- **Components:** one page per component the tenets name, from the [app shell](/fabric/components/app-shell/) to [selection](/fabric/components/selection/). Each has a live sample built on shadcn/ui, Tailwind, ReUI and AI Elements.
- **Building:** the [preferred stack](/fabric/building/stack/), [testing](/fabric/building/testing/) and the [starter kit](/fabric/building/starter-kit/).

Where the recall dashboard and the tenets disagree, the tenets win.

## Source

The site is built from markdown in [github.com/mvhenten/fabric](https://github.com/mvhenten/fabric), under `src/content/docs`. The live samples are in `src/demos`, and the starter kit is in `starter-kit/`.
