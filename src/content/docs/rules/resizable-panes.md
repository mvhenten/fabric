---
title: "Collapsible, resizable panes"
description: "Every sidebar, section list and right-hand panel collapses with one toggle and resizes by dragging its edge; each viewer's width and collapsed state persist."
sidebar:
  order: 5
---

Matthijs, 2026-12-11. This rule builds on the sidebar and right-hand panels of the [App shell](/components/app-shell/).

Every pane beside the content can be collapsed and resized. That holds for the left sidebar, a page's section list or item list in the middle column, and the right-hand panel. The viewer decides how much room each pane takes, and the shell remembers it.

**Use it** for every pane that sits beside the main content.
**Don't use it** for the main content itself, or for a wizard's step list; those take the room that is left.

## How it works

- Each pane has a collapse toggle. The left sidebar collapses Outlook-style to its icon strip. The section list collapses to a narrow strip that holds only its toggle. The right-hand panel collapses to a strip at the right edge, with buttons to expand or close it.
- An open pane resizes when the viewer drags its inner edge. The edge shows a thin accent line on hover and while dragging.
- The edge is a focusable separator with an accessible name, such as "Resize sidebar". The left and right arrow keys resize it in small steps (rule 9).
- Each pane has a minimum and a maximum width, so content never gets squeezed out.
- A collapsed pane has no drag edge. Expanding it brings back the width the viewer chose.
- The width and the collapsed state persist per viewer, in the browser's local storage. They hold across pages and visits, and are restored before the first paint, so nothing jumps.
- A collapsed right-hand panel leaves the page behind it free to use. Expanding it shows the item again.
- Widths and collapsed states never go into the link (rule 8). They belong to the viewer, not to what they share.
- Phones and portrait tablets have no side panes to resize: the floating tab bar replaces the sidebar, and the right-hand panel opens as a full-screen page (see [Phones and tablets](/rules/phones-and-tablets/)).
- Resizing and collapsing never animate; motion stays minimal (rule 17).

## Do

- Use the shared shell's panes, so every app resizes and remembers the same way.
- Pick a default width that suits the pane's content, and a minimum that keeps it readable.

## Don't

- Build a pane that only collapses, or only resizes.
- Reset a viewer's width or collapsed state on navigation.
- Put pane widths in the URL.
