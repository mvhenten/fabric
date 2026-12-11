---
title: "No decorative separators, one background"
description: "Every separator is a control that collapses, expands or resizes something, and looks like one on hover; any other line does not exist. The sidebar, top bar, section list and content share one continuous background; only raised surfaces stand apart."
sidebar:
  order: 6
---

Matthijs, 2026-12-11. These two rules apply to the [App shell](/components/app-shell/), every component and every demo. The recall dashboard is the reference.

## Every separator is a control

Every separator has a function. A separator is a control: the handle that collapses or expands a section, or the drag handle of a resizable pane. If a line does not collapse, expand or resize something, it does not exist.

So we never draw a line, border or divider to split one region, section, row or menu group from the next. White space and type hierarchy show where one part ends and the next begins.

**Use a separator** only as a control, such as the drag edge of a pane (see [Collapsible, resizable panes](/rules/resizable-panes/)) or a handle that collapses a section.
**Don't use a separator** between the sidebar, the top bar and the content, between sections of a panel or page, between rows of a list or table, around a card, or between groups in a menu.

### How it works

- A separator looks like a control on hover. A pane's drag edge shows a thin accent line and a resize cursor on hover, on focus and while dragging. A collapse handle shows its hover background, like any button.
- A separator is reachable by keyboard and has an accessible name, such as "Resize sidebar".
- Sections in a panel or on a page are split by space above each section and by its heading.
- Rows in a list or table are split by spacing. Hover and selection show a tint, not a line.
- Groups in a menu are split by spacing, or kept as one list.
- A card, a panel or a popover stands out by its surface and its shadow, never by an outline.
- A control's own shape is not a separator. The outline of an input field and the focus ring stay, because they show where to type and what has focus.

## The background flows as one whole

The sidebar, the top bar, the section list and the content share one continuous background. No region gets its own panel colour, and no region sits in a box. Regions are set apart by white space and type alone.

Raised surfaces are the only exception: cards, the right-hand panel and popovers such as menus and tooltips. They lift off the background with their own surface and a soft shadow.

### How it works

- The page wash is fixed to the window. A sticky or fixed region, such as the top bar or the sidebar, shows the same wash, so it never reads as a band.
- A wizard takes over the screen on the same wash.
- A table, Gantt chart or calendar that needs its own surface sits on a raised card, with a shadow and no outline.
- An empty state sits on the background, with no box around it.

## Do

- Give each section room above it, and a clear heading.
- Use the type scale to show what leads and what follows.
- Make every separator a control that collapses, expands or resizes, with a hover state.
- Lift a card or panel with a shadow.

## Don't

- Add a border, hairline or `<Separator />` that does nothing.
- Put a line under the top bar or beside the sidebar.
- Give the sidebar, the top bar or the section list a colour of its own.
- Box a region, such as a reading pane or a board column, in a tinted or outlined frame.
