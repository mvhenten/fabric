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
- A right-hand panel stands out by its surface and its shadow.
- Space and a heading above each section split the sections of a panel or page.
- Spacing splits the rows of a list or table. Hover and selection show a tint.
- Spacing splits the groups in a menu, or the menu stays one list.
- A resize handle keeps its line (see [Collapsible, resizable panes](/rules/resizable-panes/)).
- A control keeps its own lines, such as the outline of an input or the focus ring. They show where to type and what has focus.
- ReUI's Data Grid and Gantt keep their own grid lines.

## Do

- Use the type scale to show what leads and what follows.

## Don't

- Add a border, hairline or `<Separator />` to split regions or sections.
