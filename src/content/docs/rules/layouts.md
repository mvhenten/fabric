---
title: "Layouts"
description: "The page layouts (Dashboard, Three-column, Table, Board, Cards, Detail page, Settings, Wizard) and when to use each."
sidebar:
  order: 3
---

From ui-tenets, version 5.

## Dashboard

A grid of tiles: key numbers, charts and recent activity (see [Dashboard tiles](/components/dashboard-tiles/)).

**Use it** as the first page of every top-level section.
**Don't use it** to show or edit a single item, or as the place to work through a list.

Do:
- Show the few numbers that tell the user how things stand.
- Link each tile to the page behind it.
- Show an empty state on each tile with no data.

Don't:
- Fill it with every metric you have.

## Three-column

The sidebar, a list, and the selected item side by side, like Outlook's mail view.

**Use it** when users go through items one by one: messages, requests, sessions.
**Don't use it** when users compare many columns across items (use Table), or when items move through stages (use Board).

Do:
- Keep the list and the selected item on one page when the screen allows.
- Show the list alone on a phone, and open the item as its own page.
- Mark the selected item in the list.

Don't:
- Put more than a few fields in each list row.

## Table

A collapsible filter panel on the left, and a large table on the right.

**Use it** for large sets of data that users search, filter, sort and compare.
**Don't use it** for fewer than 10 items (use a simple sorted list or Cards), or for work that moves through stages (use Board).

Do:
- Show active filters, with a way to clear them.

Don't:
- Show columns that no one sorts or compares; put them in the detail.

See [Table view](/components/table-view/), [Filter panel and facets](/components/filter-panel/) and [Table editor](/components/table-editor/).

## Board

Columns of cards that move through stages, like Kanban or Scrum. The same cards switch between four views, chosen with the page's tabs: board, list, Gantt chart and calendar.

**Use it** for work that moves through stages, or has dates and progress.
**Don't use it** for data with no stages or dates (use Table or Cards).

Do:
- Keep the same filters across all four views.
- Let users drag cards between columns and bars along the Gantt chart.
- Use the Gantt chart for progress over time, and the calendar for dated items.

Don't:
- Put more than a title and a few key fields on a card.

See [Board](/components/board/), [Gantt chart](/components/gantt/) and [Calendar](/components/calendar/).

## Cards

A grid of cards for large items that group a lot of information, such as workspaces or personas.

**Use it** when each item is big, and users recognise it at a glance.
**Don't use it** for many small items that users compare (use Table).

Do:
- Always offer a switch to a table view of the same items.
- Show the same fields on every card, in the same place.

Don't:
- Make cards that differ in size or layout.

## Detail page

One item shown full width, its data grouped into sections.

**Use it** only when one item is too complex for the right-hand panel.
**Don't use it** when the item fits in the right-hand panel, or when users move between items quickly (use Three-column).

Do:
- Use tabs when the item has several views.

Don't:
- Put every field in one long section.

## Settings

A left list of categories and a form area on the right.

**Use it** for preferences and configuration.
**Don't use it** for the first setup of a new item (use a [wizard](#wizard)).

Do:
- Offer a search that finds a setting and jumps straight to it.

Don't:
- Add a "save all" button.

## Wizard

A full-screen flow of numbered steps. See the [Wizard](/components/wizard/) component.
