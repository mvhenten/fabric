---
title: "Collapsible, resizable panes"
description: "Collapse each sidebar, section list and right-hand panel with one toggle. Drag its edge to resize it. The browser remembers its width and collapsed state."
sidebar:
  order: 5
---

This rule builds on the sidebar and right-hand panels of the [App shell](/components/app-shell/).

Every pane beside the content collapses and resizes: the left sidebar, the section or item list in the middle column, and the right-hand panel. The user sets each pane's width, and the shell remembers it.

**Don't use it** for the main content itself, or for a wizard's step list; those take the room that is left.

## How it works

- Each pane has a collapse toggle. The left sidebar collapses to its icon strip. The section list collapses to a narrow strip with only its toggle. The right-hand panel collapses to a strip at the right edge, with buttons to expand or close it.
- Users drag an open pane's inner edge to resize it. Show a thin accent line on hover and during the drag.
- The edge of a list sits beside the list's scroll bar, never over it.
- A finger can't hover, so on a touch screen a list's edge shows a small grip. The area that takes the finger is 44px wide.
- The edge is a focusable separator with an accessible name, such as "Resize sidebar". The left and right arrow keys resize it in small steps.
- Each pane has a minimum and a maximum width, so content always fits.
- A collapsed pane has no drag edge. Expanding it brings back the width the user chose.
- Store pane widths and collapsed states in the browser's local storage. Restore them before the first paint.
- With the right-hand panel collapsed, the page behind it is free to use. Expanding it shows the item again.
- Widths and collapsed states belong to the user, so they never go into the link.
- Phones and portrait tablets have no side panes to resize (see [Phones and tablets](/rules/phones-and-tablets/)).
- Resizing and collapsing never animate.

## Do

- Use the shared shell's panes, so every app resizes and remembers the same way.
- Pick a default width that suits the pane's content, and a minimum that keeps it readable.

## Don't

- Build a pane that only collapses, or only resizes.
