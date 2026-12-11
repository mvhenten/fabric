---
title: "Inline documentation"
description: "Help text sits behind an (i) button next to the thing it explains, and opens in the right-hand panel; no tooltips for docs, no walls of text."
sidebar:
  order: 4
---

Matthijs, 2026-12-11.

Help sits behind a small (i) button next to the thing it explains. The button opens the help in the [right-hand panel](/components/right-hand-panel/), beside the page, which stays as it was.

**Use it** for any help that takes more than a few words: what a setting does, what a number on a tile means, how a field is filled in.
**Don't use it** for a field's format or limits; the field shows those itself.

## How it works

- The (i) button sits right next to the label, heading or control it explains. One button explains one thing.
- The button has an accessible name, such as "About retention", so a screen reader says what it opens.
- The panel's title names the thing it explains.
- Opening help closes an open item or edit overlay.
- Help in the panel is short: a few plain sentences, an example where it helps, and a link to the full docs when there are any.

## Do

- Put the (i) button where the question comes up.
- Write help the way you'd explain it to a colleague.

## Don't

- Use a tooltip for documentation. A tooltip only names an icon or a control.
- Put walls of help text inline on the page, above forms or under headings.
- Hide a control and explain it in help instead.
