---
title: "UI tenets and rules"
description: "The guiding principle (if you don't need it, don't add it), the five foundational tenets and the 24 UI rules every interface follows."
sidebar:
  order: 1
---

These tenets, rules, layouts and components apply to every UI we build on shadcn/ui and Tailwind.

[App shell](/components/app-shell/), [Phones and tablets](/rules/phones-and-tablets/), [Layouts](/rules/layouts/) and the component pages hold the details.

## Guiding principle

**If you don't need it, don't add it.** Nothing goes on the screen that isn't directly relevant to what the user is doing.

## Foundational tenets

1. **Never leave the user stuck.** Every state has a way forward. Rules 1, 12, 14 and 15.
2. **Editing is safe and calm.** Users change data without fear of losing work or making a mistake. Rules 3, 4, 5, 13 and 23.
3. **Fit the flow to the task.** Simple tasks stay light, and complex tasks get guidance. Rules 6, 11, 16, 20 and 21.
4. **Build for every person and device.** The UI works for everyone, on every screen and input. Rules 7, 9, 10 and 18.
5. **Keep things clear and easy to find.** Users find, share and understand what they see. Rules 2, 8, 17, 19 and 24.

## Rules

### 1. Every error offers an action

An error always comes with an action, such as retry, report this bug or get help. Errors are easy to see, and the user can dismiss them unless the page must reload. Errors never stack, and the same error shows once. Errors are never toasts (see [Errors and saving](/components/errors-and-saving/)).

### 2. Tables can be searched, filtered and sorted

The server searches, filters and sorts, so tables use paginated lists with page navigation. A table with fewer than 10 items keeps sorting and drops search and filters.

### 3. Viewing and editing are separate

A page only shows data. Each part that can change has an edit button. It opens an overlay over one third or two thirds of the page, as the task needs, and the page stays visible behind it. Clicking outside the editor closes it.

Users edit in place only where moving items is the main way they work:

- dragging a card to another column on a board;
- moving or resizing a bar on a Gantt chart;
- typing into a cell of a table editor.

Each of these changes saves at once.

### 4. Edits are atomic

Save each non-destructive change on its own. Save text when the user leaves the field and selections when the user makes them. Keep completed saves when the user closes the editor.

### 5. No blocking overlays for normal work

We never show or edit data in modals, blocking overlays or full-screen views. Wizards, delete confirmations, phone sheets and the [image gallery](/components/gallery/) viewer are the only exceptions.

### 6. Complex flows are wizards

A flow with several steps or complex interactions, such as onboarding or setting up a new item, is a full-screen [wizard](/components/wizard/). Creating an item always uses a wizard, so pages never hold a plain "New" form.

### 7. Responsive means native to each device

Adapt the layout and controls to the screen size and input method:

- Phone: native navigation, built for one thumb.
- Tablet: its own way of working, with multi-finger gestures.
- Laptop: dense data and quick previews.
- Desktop: more on screen.
- Large window: keyboard shortcuts first.

See [Phones and tablets](/rules/phones-and-tablets/).

### 8. Every page can be shared as a link

A link to any page opens what the user sees.

A link holds:

- the section;
- the chosen view or tab;
- the search, filters, sort order and page;
- the selected item;
- the time range on pages with time charts.

A link never holds an open panel, such as the edit overlay or notifications, and never opens an edit.

### 9. Controls work with keyboards and screen readers

Give each interactive control an accessible name and support its operation by keyboard.

### 10. Every UI supports themes

Every UI has a light mode and a dark mode at least.

### 11. Forms state what they expect

- A form says up front what each field expects.
- A field shows its limits. An 8-digit number looks like an 8-digit field.
- When a field blocks a key, the user sees why. Typing letters in a phone field never does nothing.
- We never show alarming errors while the user is still filling in the form.
- Submit validates on the client first for fast feedback, then on the server.
- A field error is one sentence, with an example of valid input.

See [Inline documentation](/rules/inline-documentation/).

### 12. Waiting has four limits

- Under 0.1 seconds, show the result without a loading indicator.
- From 0.1 seconds through 1 second, show progress and lock the form.
- Above 1 second through 10 seconds, show a loading screen.
- Above 10 seconds, run the work in the background and show a placeholder where the result will appear.

### 13. Delete with friction

Before deleting one item, ask the user to type its name. For bulk deletion, ask the user to type `delete` followed by the number of selected items.

### 14. Empty states guide the user

Skeletons show while data loads. When there is no data, the page shows a short message and one action, such as "Create your first project".

### 15. Never hide a control

Keep unavailable controls visible and disabled. Explain why the user can't use them.

### 16. Navigation runs overview, detail, edit

The app can have seven or more top-level sections. Each starts with an overview, then a detail view, then an edit view. On a wide enough screen, the list and the selected item share one page.

### 17. Motion is minimal

Motion only shows a change, such as a panel opening. It always respects the system's reduced-motion setting.

### 18. Ready for every language

The UI is ready for other languages and regions: no hard-coded strings, and dates and numbers formatted by locale. We add translations when we need them.

### 19. UI text is short and plain

UI text uses short, plain and friendly words, no jargon, and one name for a thing everywhere.

### 20. The data picks the layout

The shape of a page's data picks its layout first (see [Layouts](/rules/layouts/)). The editor never depends on the layout.

### 21. Items open in the right-hand panel

An item selected from a list, board, table or card grid opens in the [right-hand panel](/components/right-hand-panel/). An item gets its own detail page only when it is too complex for the panel.

### 22. Use proven components, never build our own

We never build our own calendar, Gantt chart, board, data grid or chat UI. We adopt an accessible, maintained component and use it as it comes (see Components). See [Preferred stack](/building/stack/) for the component libraries Fabric uses.

### 23. No success messages

When a user's action works, the screen shows the result and nothing else: no toast, no banner and no "deleted" message.

A success notification is only for work that ran in the background and took long, and that the app told the user about.

- It never moves or covers content.
- It has no Undo and no other buttons. [Delete with friction](#13-delete-with-friction) prevents the mistake instead.

Notifications never stack on a phone. Clearing an inbox there must never fill the screen with Undo buttons.

Errors keep their action (rule 1). The [notifications panel](/components/notifications/) behind the bell is a list the user opens, and its cards keep their actions.

### 24. A reference is a link

When the screen mentions another item of the app, the text links to it. A session that shows "Foreman" as its persona links that word to the Foreman persona. Users never search for something they can already see.

- The link opens the item itself. An item with no page or panel links to the list of what belongs to it, such as a person's tasks.
- It is a real link with its own address, so users can open it in a new tab or copy it (rule 8).
- It looks like a link before the user points at it.
- In a table, a reference in a cell is a link, and the rest of the row opens the row's item.
- One way in is enough. A reference stays plain text inside a card or list row that is itself one link, and next to a button that opens the same item.

Text with nothing to open in the app, such as a model or a date, stays plain.
