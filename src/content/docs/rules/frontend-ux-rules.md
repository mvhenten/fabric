---
title: "Frontend and UX rules"
description: "Rules for data loading, live updates, tabs and workers, building, and layout in any web app."
sidebar:
  order: 5
---

## Design first

- Show each UI change in a prototype or component story. Start building after the reviewer approves the design.

## Data loading

- Load data through TanStack Query. Use its built-in options for polling, pacing, retries and backoff.
- App-wide defaults: no refetch on window focus or reconnect, no automatic retry, never retry a 429.
- Limit background refreshes to three requests per second per tab.
- A hidden or unfocused tab does not refresh and may go stale. It catches up when someone looks at it again.
- A page load may burst above the ceiling.
- Slow-moving data: a background refresh every few seconds is fine.
- Fast-moving data, such as a streaming transcript: a WebSocket. Never long polling.

## Tabs and workers

- Tabs share data in the browser through one shared web worker. No polling per tab.
- Use the worker to relay updates. When it stops, each tab reloads its state from the server.
- The same holds on the server: never rely on in-memory or socket state in a Cloudflare Worker or Durable Object. Data lives in storage, and a reconnecting client catches up by cursor.
- Keep work on the client: client CPU is free, and backend minutes cost money.

## Building

- Use an off-the-shelf library where one exists, and name it and why.
- Publish an event for each user action so agents can subscribe to it.

## Layout and design

- No centred layouts. Pages fill from the left, set once in the shared layout.
- Use the available width on large screens. Keep the layout usable at 390px.
