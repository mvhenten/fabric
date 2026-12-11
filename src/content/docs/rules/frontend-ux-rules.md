---
title: "Frontend and UX rules"
description: "Matthijs's rules for data loading, live updates, tabs and workers, building, and layout in any web app."
sidebar:
  order: 5
---

From the Recall memory "frontend-ux-rules" (Matthijs, 2026-12-06). Read it before you design or build UI.

## Design first

- Design before building. Every UI change starts as a reviewable design: Storybook stories, or a clickable recall artifact.
- Building starts after Matthijs approves the design.

## Data loading

- Load data through react-query, used the plain way, with no hand-made fetch, polling, pacing, retry or backoff code around it.
- App-wide defaults: no refetch on window focus or reconnect, no automatic retry, never retry a 429.
- No fast polling. Background refreshes total at most 3 requests per second per tab. Refreshes never aim for that ceiling.
- A hidden or unfocused tab does not refresh and may go stale. It catches up when someone looks at it again.
- A page load may burst above the ceiling.
- Slow-moving data: a background refresh every few seconds is fine.
- Fast-moving data, such as a streaming transcript: a WebSocket. Never long polling.

## Tabs and workers

- Tabs share data in the browser through one shared web worker. No polling per tab.
- The worker only passes data along. The server holds the truth. The worker can die at any time, and every tab recovers from the server.
- The same holds on the server: never rely on in-memory or socket state in a Cloudflare Worker or Durable Object. Data lives in storage, and a reconnecting client catches up by cursor.
- Keep work on the client: client CPU is free, and backend minutes cost money.

## Building

- Use an off-the-shelf library where one exists, and name it and why.
- Every input a person can give in a frontend is an event agents can subscribe to.

## Layout and design

- No centred layouts. Pages fill from the left, set once in the shared layout.
- Wide-first and airy, nothing like Jira. Phones still work at 390px.
