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
- A swipe on a row in a list acts on that row. It reveals one action on each side, such as Archive.
- A swipe left or right on an open item moves to the next or previous item.
- Users pull a list down from its top to refresh it.
- The right-hand panel opens as a full-screen page.
- A long press starts selection mode in lists and card grids.

## Layout and safe area

Build the phone layout first. The `desktop:` variant adds the desktop parts from 1024px, except on a touch screen held upright (see [Design tokens](/foundations/tokens/#posture-and-safe-area)). An app installed to a home screen puts `safe-area-frame` on its outer frame, so the notch and the home bar never cover its content.

## Tablets

A tablet is never a big phone.

- **Portrait:** the floating tab bar replaces the sidebar, and the content uses the full width.
- **Landscape:** the tablet works like a laptop, with the sidebar collapsed to its icon strip and the right-hand panels.
- Navigation never needs repeated taps.
