---
title: "Frontend and UX rules"
description: "Matthijs's rules for data loading, live updates, tabs and workers, building, and layout in any web app."
sidebar:
  order: 5
---

Carried over word for word from the Recall memory "frontend-ux-rules" (Matthijs, 2026-12-06). Read before designing or building UI.

## Design first

- Design before building. Every UI change is first shown as a reviewable design: Storybook stories, or a clickable recall artifact.
- Matthijs reviews the design; building starts only after he approves it.

## Data loading

- Load data through react-query used the plain way: no hand-made fetch, polling, pacing, retry or backoff code around it.
- App-wide defaults: no refetch on window focus or reconnect, no automatic retry, never retry a 429.
- No fast polling. Background refreshes may total at most 3 requests per second per tab. That is a ceiling, not a target.
- A hidden or unfocused tab does not refresh at all and may go stale; it catches up when it is looked at again.
- A page load may burst above the ceiling.
- Slow-moving data: a background refresh every few seconds is fine.
- Fast-moving data (for example transcript streaming): a proper data channel, a WebSocket. Never long polling.

## Tabs and workers

- Tabs share data in the browser through one shared web worker. No polling per tab.
- The worker is a pipe, never the source of truth: it may die at any time and every tab recovers from the server.
- The same holds server side: never rely on Cloudflare Worker or Durable Object in-memory or socket state. Data lives in storage; a reconnecting client catches up by cursor.
- Don't shift cost to the backend: client CPU is free, backend minutes are paid.

## Building

- Use off-the-shelf libraries where they exist; name the library chosen and why.
- Every input a person can give in a frontend is an event agents can subscribe to.

## Layout and design

- No centered layouts: pages fill from the left, fixed once in the shared layout.
- Wide-first, airy, nothing Jira-like; phones still work at 390px.
