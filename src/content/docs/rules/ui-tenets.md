---
title: "UI tenets and rules"
description: "The five foundational tenets and the 22 UI rules every interface follows (ui-tenets, version 5)."
sidebar:
  order: 1
---

These tenets, rules, layouts and components apply to every UI we build on shadcn/ui and Tailwind.

This page carries over the Recall artifact "ui-tenets", version 5, word for word. The rest of that artifact lives on [App shell](/components/app-shell/), [Phones and tablets](/rules/phones-and-tablets/), [Layouts](/rules/layouts/) and the component pages. [Inline documentation](/rules/inline-documentation/) adds a rule that came after version 5: help text sits behind an (i) button and opens in the right-hand panel. [Collapsible, resizable panes](/rules/resizable-panes/) adds another: every sidebar and panel collapses and resizes, and remembers both per viewer. The [App shell](/components/app-shell/) adds that the sidebar owns the left edge: it runs the full height of the window, holds the logo, name and collapse button at its top, and the top bar sits to its right. [No decorative separators, one background](/rules/no-decorative-separators/) adds the last two: every separator is a control that collapses, expands or resizes something, and the sidebar, top bar, section list and content share one continuous background.

## Foundational tenets

1. **Never leave the user stuck.** Every state offers a way forward. Rules 1, 12, 14 and 15.
2. **Editing is safe and calm.** Users change data without fear of losing work or making a mistake. Rules 3, 4, 5 and 13.
3. **Fit the flow to the task.** Simple tasks stay light, and complex tasks get guidance. Rules 6, 11, 16, 20 and 21.
4. **Build for every person and device.** The UI works for everyone, on every screen and input. Rules 7, 9, 10 and 18.
5. **Keep things clear and easy to find.** Users find, share and understand what they see. Rules 2, 8, 17 and 19.

## Rules

### 1. Every error offers an action

An error always comes with an action, such as retry, report this bug or get help. Errors are easy to see. The user can always dismiss an error, unless the page cannot go on and must be reloaded. Errors never stack on each other, and the same error shows only once. Errors never appear as toasts (see [Errors and saving](/components/errors-and-saving/)).

### 2. Tables can be searched, filtered and sorted

Every table can be searched, filtered and sorted. The server does this work, so tables use paginated lists with page navigation. A table with fewer than 10 items skips search and filters, and keeps sorting.

### 3. Viewing and editing are separate

A page only shows data. Each part that can be edited has an edit button. The button opens an overlay that covers one third or two thirds of the page, as the task needs. The page behind it stays visible. Clicking the page behind the overlay cancels the edit, the same as the cancel button.

Direct manipulation is the exception. Users edit in place when moving things is the main way they work:

- dragging a card to another column on a board;
- moving or resizing a bar on a Gantt chart;
- typing into a cell of a table editor.

Each of these changes saves at once, as one atomic edit (rule 4).

### 4. Edits are atomic

Editing saves the smallest piece of data it can. A non-destructive edit, such as a new name or a choice in a list, saves the moment the user makes it. So cancelling an overlay never throws work away.

### 5. No blocking overlays for normal work

We never use modals, blocking overlays or full-screen views to show or edit data. Wizards (rule 6), delete confirmations (rule 13) and phone sheets (see Phones and tablets) are the only exceptions.

### 6. Complex flows are wizards

A flow with several steps or complex interactions is a multi-step wizard that takes over the whole screen. Examples are onboarding and the first setup of a new item. Creating an item always uses a wizard, so pages never hold a plain "New" form. See the [Wizard](/components/wizard/) component.

### 7. Responsive means native to each device

We never shrink the desktop design onto a phone. We design at least four or five layouts, each for its screen size and input device.

- Phone: native navigation, built for one thumb.
- Tablet: its own way of working, with multi-finger gestures.
- Laptop: dense data and quick previews.
- Desktop: uses the extra room to show more.
- Large window: leans on keyboard shortcuts.

See [Phones and tablets](/rules/phones-and-tablets/) for the details.

### 8. Every page can be shared as a link

A user can share any page as a link, and the link opens what they see. State in the URL is one way to do this, not a rule that all state goes there.

A link holds:

- the section;
- the chosen view or tab;
- the search, filters, sort order and page;
- the selected item;
- the time range on pages with time charts.

A link never holds an open panel, such as the edit overlay or notifications. A shared link shows the same data, and never opens an edit.

### 9. Everything is accessible

All buttons and links meet accessibility standards.

### 10. Every UI supports themes

Every UI supports themes, with a light mode and a dark mode at least.

### 11. Forms state what they expect

- A form states up front what each field expects.
- Where input has limits, the field shows it. An 8-digit number looks like an 8-digit field.
- If the field blocks a key, the user sees why. Typing letters in a phone field never just does nothing.
- We never show alarming errors while the user is still filling in the form.
- Submit runs validation: on the client first for fast feedback, then on the server.
- A field error is one sentence, with an example of valid input.

### 12. Waiting follows Nielsen's limits

- Under 0.1 seconds: no indicator. The result just appears.
- Up to 1 second: the form shows progress and locks.
- Up to 10 seconds: a loading screen keeps the user engaged.
- Over 10 seconds: the work runs in the background. Placeholders show where the result will appear, such as a new row in a list.

### 13. Delete with friction

Every one-way action, such as a delete, asks the user to type the item's name before it runs. This holds for bulk actions too.

### 14. Empty states guide the user

Skeletons show while data loads. When data has loaded and there is none, the page shows a short message and one action to get started, such as "Create your first project".

### 15. Never hide a control

When a user cannot use a control, we show it disabled with the reason. We never hide it.

### 16. Navigation runs overview, detail, edit

The app can have seven or more top-level sections. Each section starts with an overview, then a detail view, then an edit view. When the screen is wide enough, the list and the selected item share one page.

### 17. Motion is minimal

Motion stays minimal and only shows a change, such as a panel opening. It always respects the system's reduced-motion setting.

### 18. Ready for every language

The UI is always ready for other languages and regions: no hard-coded strings, and dates and numbers formatted by locale. We add translations only when we need them.

### 19. UI text follows Apple's writing guidance

UI text follows Apple's Human Interface Guidelines on writing: short, plain and friendly words, no jargon, and the same name for a thing everywhere.

### 20. The data picks the layout

We pick a page's layout first, from the shape of its data (see [Layouts](/rules/layouts/)). The editor never depends on the layout: editing uses the right-hand overlay (rule 3), and creating uses a wizard (rule 6).

### 21. Items open in the right-hand panel

From any list, board, table or card grid, a selected item opens in the [right-hand panel](/components/right-hand-panel/). An item gets its own detail page only when it is too complex to fit there. We avoid detail pages where we can.

### 22. Use proven components, never build our own

We never build our own calendar, Gantt chart, board, data grid or chat UI. We adopt an accessible, maintained component and use it as it comes (see Components).

## Open

- Design tokens: the spacing scale, type sizes and colours behind the white-space rhythm. Not yet defined.

Fabric's [Design tokens](/foundations/tokens/) page is the first answer to this open point, taken from the recall dashboard.

## Sources

- [ReUI on GitHub](https://github.com/keenthemes/reui): Event Calendar, Gantt, Kanban and Data Grid. MIT licence, about 4.4k stars, active as of 2026-12-07.
- [AI Elements in shadcn/ui](https://ui.shadcn.com/docs/components)
