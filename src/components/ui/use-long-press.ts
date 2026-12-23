"use client"

import { type HTMLAttributes, type PointerEvent, useEffect, useRef } from "react"

// How long a press lasts before it counts as a long press, and how far the finger may
// drift meanwhile, so a swipe never starts one. A finger that holds still still drifts
// more than 10px. A scroll needs no limit: the browser takes the pointer.
const PRESS_MS = 500
const SLOP_PX = 36

// A swipe can start slower than that. So the press starts over each time the finger gets
// this much further from where it began. A hand that shakes doesn't get further.
const REST_PX = 10

// Selection mode moves the rows, so the click that ends the press can land on whatever
// is under the finger by then. It is swallowed wherever it lands, up to the next press.
// Only the finger's or the mouse's own: the other one may be busy at the same time.
const swallowReleaseClick = (pointerType: string) => {
  const done = new AbortController()
  // Not every browser gives a click a pointer type.
  const isOwn = (event: MouseEvent) => ((event as globalThis.PointerEvent).pointerType ?? pointerType) === pointerType
  const once = { capture: true, signal: done.signal }
  document.addEventListener(
    "click",
    (event) => {
      if (!isOwn(event)) return
      event.preventDefault()
      event.stopPropagation()
      done.abort()
    },
    once
  )
  document.addEventListener("pointerdown", (event) => isOwn(event) && done.abort(), once)
}

// A long press on an element, such as a list row, to start selection mode. The click
// that ends a long press is swallowed, so the row does not also open.
export function useLongPress({ onLongPress, disabled = false }: { onLongPress: () => void; disabled?: boolean }): {
  longPressProps: HTMLAttributes<HTMLElement>
} {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const start = useRef({ x: 0, y: 0 })
  const reached = useRef(0)
  const touch = useRef(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  const cancel = () => {
    clearTimeout(timer.current)
    timer.current = undefined
  }
  const wait = ({ pointerType }: PointerEvent, distance: number) => {
    cancel()
    reached.current = distance
    timer.current = setTimeout(() => {
      timer.current = undefined
      swallowReleaseClick(pointerType)
      onLongPress()
    }, PRESS_MS)
  }

  return {
    longPressProps: {
      onPointerDown: (event) => {
        touch.current = event.pointerType === "touch"
        if (disabled || event.button !== 0) return
        start.current = { x: event.clientX, y: event.clientY }
        wait(event, 0)
      },
      onPointerMove: (event) => {
        if (timer.current === undefined) return
        const distance = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y)
        if (distance > SLOP_PX) cancel()
        else if (distance > reached.current + REST_PX) wait(event, distance)
      },
      onPointerUp: cancel,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
      // A touch screen opens its own menu on a long press; the press is ours.
      onContextMenu: (event) => {
        if (!disabled && touch.current) event.preventDefault()
      },
    },
  }
}
