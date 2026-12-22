"use client"

import { useDrag } from "@use-gesture/react"
import { type HTMLAttributes, type RefObject, useRef } from "react"

// How far a swipe travels before it counts, and how close to the element's left edge
// a swipe starts to count as "back".
const SWIPE_PX = 64
const EDGE_PX = 24

// Swipes on an open item: left for the next item, right for the previous one, and from
// the left edge for back. Put `ref` and `bind()` on the item's element. Vertical moves
// stay with the browser, so the item still scrolls.
export function useSwipeNavigation({
  onNext,
  onPrevious,
  onBack,
}: {
  onNext?: () => void
  onPrevious?: () => void
  onBack?: () => void
}): {
  ref: RefObject<HTMLDivElement | null>
  bind: () => HTMLAttributes<HTMLElement>
} {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useDrag(
    ({ last, tap, initial: [x0], movement: [mx, my] }) => {
      if (!last || tap || Math.abs(mx) < SWIPE_PX || Math.abs(mx) < Math.abs(my)) return
      const fromEdge = x0 - ref.current!.getBoundingClientRect().left < EDGE_PX
      if (mx > 0 && fromEdge && onBack) onBack()
      else if (mx > 0) onPrevious?.()
      else onNext?.()
    },
    // Without pointer capture, a tap still clicks the button under the finger.
    { axis: "x", filterTaps: true, pointer: { capture: false } }
  )
  return { ref, bind: () => ({ ...drag(), style: { touchAction: "pan-y" } }) }
}
