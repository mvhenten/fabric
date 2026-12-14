---
title: "Phones and tablets"
description: "How phones and tablets get their own native layouts instead of a shrunk desktop design."
sidebar:
  order: 2
---

The details behind rule 7 of the [UI tenets](/rules/ui-tenets/).

## Phones

- Use full-screen pages for navigation and sheets for temporary controls. Open image sets in the [full-screen gallery](/components/gallery/).
- A floating tab bar sits just above the bottom edge and holds the top-level sections, with a "More" tab for the rest.
- Sheets slide up from the bottom: one swipe opens them to half height, a second to full height.
- Users swipe from the left edge to go back.
- A page header, on the pages that have one (see [App shell](/components/app-shell/#page-header)), is one compact line, with no subtitle or large title block. The content starts right under it. The edge swipe and the back control take users back.
- The app's primary action, such as "New message", sits in the tab bar, not in the top bar or a page header.
- In a list, users swipe left or right to move to the next or previous item.
- The right-hand panel opens as a full-screen page.
- A long press starts selection mode in lists and card grids.

## Tablets

A tablet is never a big phone.

- **Portrait:** the floating tab bar replaces the sidebar, and the content uses the full width.
- **Landscape:** the tablet works like a laptop, with the sidebar collapsed to its icon strip and the right-hand panels.
- Navigation never needs repeated taps.
