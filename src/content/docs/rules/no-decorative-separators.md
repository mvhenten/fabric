---
title: "No decorative separators"
description: "No lines, borders or dividers between regions or sections; white space and type hierarchy do that job. A separator is allowed only where it does something, such as a resize handle."
sidebar:
  order: 6
---

Matthijs, 2026-12-11. This rule applies to the [App shell](/components/app-shell/), every component and every demo.

A line on the screen must do a job. We never draw a line, border or divider just to split one region or section from the next. White space and type hierarchy show where one part ends and the next begins.

**Use a separator** only where it does something. A resize handle is the main case: its line shows the viewer where to grab, and it moves the edge.
**Don't use a separator** between the sidebar, the top bar and the content, between sections of a panel or page, between rows of a list or table, or between groups in a menu.

## How it works

- The sidebar, top bar, section list and content meet with no line between them. Spacing and the surface colour set them apart.
- A right-hand panel stands out by its surface and its shadow, not by an edge line.
- Sections in a panel or on a page are split by space above each section and by its heading.
- Rows in a list or table are split by spacing. Hover and selection show a tint, not a line.
- Groups in a menu are split by spacing, or kept as one list.
- A resize handle shows its thin accent line on hover, on focus and while dragging (see [Collapsible, resizable panes](/rules/resizable-panes/)). That line does a job, so it stays.
- Lines that belong to a control stay too, such as the outline of an input or the focus ring. They show where to type and what has focus.
- Components we adopt as they come, such as ReUI's Data Grid and Gantt (rule 22), keep their own grid lines.

## Do

- Give each section room above it, and a clear heading.
- Use the type scale to show what leads and what follows.

## Don't

- Add a border, hairline or `<Separator />` to split regions or sections.
- Put a line under the top bar or beside the sidebar.
- Add a separator between groups of menu items.
