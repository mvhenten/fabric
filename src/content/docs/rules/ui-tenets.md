---
title: "UI tenets and rules"
description: "The five foundational tenets and the 22 UI rules every interface follows (ui-tenets, version 5)."
sidebar:
  order: 1
---

These tenets, rules, layouts and components apply to every UI we build on shadcn/ui and Tailwind.

This page comes from the Recall artifact "ui-tenets", version 5. The rest of that artifact lives on [App shell](/components/app-shell/), [Phones and tablets](/rules/phones-and-tablets/), [Layouts](/rules/layouts/) and the component pages. Each later rule has its own page: [Inline documentation](/rules/inline-documentation/), [Collapsible, resizable panes](/rules/resizable-panes/), [No decorative separators](/rules/no-decorative-separators/) and [The sidebar owns the left edge](/rules/sidebar-owns-left-edge/).

## Foundational tenets

1. **Never leave the user stuck.** Every state has a way forward. Rules 1, 12, 14 and 15.
2. **Editing is safe and calm.** Users change data without fear of losing work or making a mistake. Rules 3, 4, 5 and 13.
3. **Fit the flow to the task.** Simple tasks stay light, and complex tasks get guidance. Rules 6, 11, 16, 20 and 21.
4. **Build for every person and device.** The UI works for everyone, on every screen and input. Rules 7, 9, 10 and 18.
5. **Keep things clear and easy to find.** Users find, share and understand what they see. Rules 2, 8, 17 and 19.

## Rules

### 1. Every error offers an action

An error always comes with an action, such as retry, report this bug or get help. Errors are easy to see, and the user can dismiss them unless the page must reload. Errors never stack, and the same error shows once. Errors are never toasts (see [Errors and saving](/components/errors-and-saving/)).

### 2. Tables can be searched, filtered and sorted

The server searches, filters and sorts, so tables use paginated lists with page navigation. A table with fewer than 10 items keeps sorting and drops search and filters.

### 3. Viewing and editing are separate

A page only shows data. Each part that can change has an edit button. It opens an overlay over one third or two thirds of the page, as the task needs, and the page stays visible behind it. Clicking that page cancels the edit, like the cancel button.

Users edit in place only where moving items is the main way they work:

- dragging a card to another column on a board;
- moving or resizing a bar on a Gantt chart;
- typing into a cell of a table editor.

Each of these changes saves at once.

### 4. Edits are atomic

An edit saves the smallest piece of data it can. A non-destructive edit, such as a new name or a choice in a list, saves the moment the user makes it. So cancelling an overlay never throws work away.

### 5. No blocking overlays for normal work

We never show or edit data in modals, blocking overlays or full-screen views. Wizards, delete confirmations and phone sheets are the only exceptions.

### 6. Complex flows are wizards

A flow with several steps or complex interactions, such as onboarding or setting up a new item, is a full-screen [wizard](/components/wizard/). Creating an item always uses a wizard, so pages never hold a plain "New" form.

### 7. Responsive means native to each device

We never shrink the desktop design onto a phone. We design at least four or five layouts, each for a screen size and input device:

- Phone: native navigation, built for one thumb.
- Tablet: its own way of working, with multi-finger gestures.
- Laptop: dense data and quick previews.
- Desktop: more on screen.
- Large window: keyboard shortcuts first.

See [Phones and tablets](/rules/phones-and-tablets/).

### 8. Every page can be shared as a link

A link to any page opens what the user sees. State in the URL is one way to do this. Not all state has to go there.

A link holds:

- the section;
- the chosen view or tab;
- the search, filters, sort order and page;
- the selected item;
- the time range on pages with time charts.

A link never holds an open panel, such as the edit overlay or notifications, and never opens an edit.

### 9. Everything is accessible

All buttons and links meet accessibility standards.

### 10. Every UI supports themes

Every UI has a light mode and a dark mode at least.

### 11. Forms state what they expect

- A form says up front what each field expects.
- A field shows its limits. An 8-digit number looks like an 8-digit field.
- When a field blocks a key, the user sees why. Typing letters in a phone field never does nothing.
- We never show alarming errors while the user is still filling in the form.
- Submit validates on the client first for fast feedback, then on the server.
- A field error is one sentence, with an example of valid input.

### 12. Waiting follows Nielsen's limits

- Under 0.1 seconds: no indicator. The result appears.
- Up to 1 second: the form shows progress and locks.
- Up to 10 seconds: a loading screen keeps the user engaged.
- Over 10 seconds: the work runs in the background. Placeholders show where the result will appear, such as a new row in a list.

### 13. Delete with friction

A one-way action, such as a delete, asks the user to type the item's name first. Bulk actions too.

### 14. Empty states guide the user

Skeletons show while data loads. When there is no data, the page shows a short message and one action, such as "Create your first project".

### 15. Never hide a control

A control the user can't use shows disabled, with the reason. We never hide it.

### 16. Navigation runs overview, detail, edit

The app can have seven or more top-level sections. Each starts with an overview, then a detail view, then an edit view. On a wide enough screen, the list and the selected item share one page.

### 17. Motion is minimal

Motion only shows a change, such as a panel opening. It always respects the system's reduced-motion setting.

### 18. Ready for every language

The UI is ready for other languages and regions: no hard-coded strings, and dates and numbers formatted by locale. We add translations when we need them.

### 19. UI text follows Apple's writing guidance

UI text follows Apple's Human Interface Guidelines on writing: short, plain and friendly words, no jargon, and one name for a thing everywhere.

### 20. The data picks the layout

The shape of a page's data picks its layout first (see [Layouts](/rules/layouts/)). The editor never depends on the layout.

### 21. Items open in the right-hand panel

An item selected from a list, board, table or card grid opens in the [right-hand panel](/components/right-hand-panel/). An item gets its own detail page only when it is too complex for the panel. We avoid detail pages where we can.

### 22. Use proven components, never build our own

We never build our own calendar, Gantt chart, board, data grid or chat UI. We adopt an accessible, maintained component and use it as it comes (see Components).

## Open

- Design tokens: the spacing scale, type sizes and colours behind the white-space rhythm. Not yet defined.

Fabric's [Design tokens](/foundations/tokens/) page is the first answer, taken from the recall dashboard.

## Sources

- [ReUI on GitHub](https://github.com/keenthemes/reui): Event Calendar, Gantt, Kanban and Data Grid. MIT licence, about 4.4k stars, active as of 2026-12-07.
- [AI Elements in shadcn/ui](https://ui.shadcn.com/docs/components)
