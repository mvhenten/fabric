---
title: "Transparent base layer"
description: "The top bar, the sidebar, the collapsed panel strip and other chrome on the base layer paint no background; only floating surfaces paint."
sidebar:
  order: 9
---

This rule applies to the [App shell](/components/app-shell/) and every demo.

Everything on the base layer of the screen has no background of its own. That covers the top bar, the sidebar, the collapsed panel strip and any other chrome at the same level. The page's gradient background then runs unbroken behind the chrome.

Only surfaces that float above the base layer paint a background: panels, sheets, menus, the tab bar and cards.

The [app shell sample](/samples/app-shell/) is the reference for this rule. Its sidebar and top bar paint nothing, and its top bar scrolls away with the page.
