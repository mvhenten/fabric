---
title: "Layouts"
description: "The page layouts (Dashboard, Three-column, Table, Board, Cards, Detail page, Settings, Wizard) and when to use each."
sidebar:
  order: 3
---

From ui-tenets, version 5. We pick a page's layout first, from the shape of its data (rule 20).

## Dashboard

A grid of tiles: key numbers, charts and recent activity (see [Dashboard tiles](/fabric/components/dashboard-tiles/)).

**Use it** as the first page of every top-level section.
**Don't use it** to show or edit a single item, or as the place to work through a list.

Do:
- Show the few numbers that tell the user how things stand.
- Link each tile to the page behind it.
- Show an empty state on each tile with no data.

Don't:
- Edit data on the dashboard.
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
- Edit in the item column: edits open the right-hand overlay.

## Table

A collapsible filter panel on the left, and a large table on the right.

**Use it** for large sets of data that users search, filter, sort and compare.
**Don't use it** for fewer than 10 items (use a simple sorted list or Cards), or for work that moves through stages (use Board).

Do:
- Run search, filters and sorting on the server, with page navigation (rule 2).
- Show active filters, with a way to clear them.
- Open an item's detail and editing in the right-hand overlay.

Don't:
- Edit inside cells, unless the page uses the table editor.
- Show columns that no one sorts or compares; put them in the detail.

See [Table view](/fabric/components/table-view/), [Filter panel and facets](/fabric/components/filter-panel/) and [Table editor](/fabric/components/table-editor/).

## Board

Columns of cards that move through stages, like Kanban or Scrum. The same cards switch between four views, chosen with the page's tabs: board, list, Gantt chart and calendar.

**Use it** for work that moves through stages, or has dates and progress.
**Don't use it** for data with no stages or dates (use Table or Cards).

Do:
- Keep the same filters across all four views.
- Let users drag cards between columns and bars along the Gantt chart; each move saves at once.
- Use the Gantt chart for progress over time, and the calendar for dated items.

Don't:
- Put more than a title and a few key fields on a card.
- Type into a card: field edits open the right-hand overlay.

See [Board](/fabric/components/board/), [Gantt chart](/fabric/components/gantt/) and [Calendar](/fabric/components/calendar/).

## Cards

A grid of cards for large items that group a lot of information, such as workspaces or personas.

**Use it** when each item is big, and users recognise it at a glance.
**Don't use it** for many small items that users compare (use Table).

Do:
- Always offer a switch to a table view of the same items.
- Show the same fields on every card, in the same place.

Don't:
- Make cards that differ in size or layout.
- Edit on the card: edits open the right-hand overlay.

## Detail page

One item shown full width, its data grouped into sections.

**Use it** only when one item is too complex for the right-hand panel (rule 21).
**Don't use it** when the item fits in the right-hand panel, or when users move between items quickly (use Three-column).

Do:
- Give each section its own edit button (rule 3).
- Use tabs when the item has several views.

Don't:
- Edit in place on the page.
- Put every field in one long section.

## Settings

A left list of categories and a form area on the right.

**Use it** for preferences and configuration.
**Don't use it** for the first setup of a new item (use a wizard, rule 6).

Do:
- Save each setting the moment the user changes it (rule 4).
- Offer a search that finds a setting and jumps straight to it.
- Show a disabled setting with its reason (rule 15).

Don't:
- Add a "save all" button.
- Hide settings the user cannot change.

## Wizard

A full-screen flow of numbered steps. See the [Wizard](/fabric/components/wizard/) component.
