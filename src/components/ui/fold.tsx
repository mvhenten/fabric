"use client"

import { ChevronDownIcon } from "lucide-react"
import { type CSSProperties, type FocusEvent, type ReactNode, useCallback, useId, useRef, useState } from "react"

import { cn } from "cn"

// The first lines of a long text, with a button that shows all of it and folds it again.
// Text that fits shows whole, without a button.
export function Fold({
  lines,
  more = "Show all",
  less = "Show less",
  className,
  children,
}: {
  /** How many lines show while folded. */
  lines: number
  /** Such as "Show the whole prompt". */
  more?: string
  less?: string
  className?: string
  children: ReactNode
}) {
  const id = useId()
  const frame = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [long, setLong] = useState(false)

  // Measures only while folded: the open text has no limit to compare with.
  const measure = useCallback(
    (content: HTMLDivElement | null) => {
      if (!content || open) return
      const compare = () => setLong(content.offsetHeight > Number.parseFloat(getComputedStyle(content.parentElement!).maxHeight) + 1)
      compare()
      const observer = new ResizeObserver(compare)
      observer.observe(content)
      return () => observer.disconnect()
    },
    [lines, open]
  )

  const toggle = () => {
    setOpen(!open)
    // Folding a text that was scrolled past would leave the reader below it.
    if (open) requestAnimationFrame(() => frame.current?.scrollIntoView({ block: "nearest" }))
  }

  // Tab reaches a link in the hidden part, so that part has to show.
  const showFocused = (event: FocusEvent<HTMLDivElement>) => {
    if (event.target.getBoundingClientRect().bottom > event.currentTarget.getBoundingClientRect().bottom) setOpen(true)
  }

  return (
    <div ref={frame} data-slot="fold" className={cn("grid grid-cols-[minmax(0,1fr)] gap-1", className)}>
      <div
        id={id}
        onFocus={open ? undefined : showFocused}
        style={{ "--fold-lines": lines } as CSSProperties}
        className={cn(
          !open && "max-h-[calc(var(--fold-lines)*1lh)] overflow-clip",
          long && !open && "mask-[linear-gradient(to_bottom,black_calc(100%-2.5lh),transparent)]"
        )}
      >
        <div ref={measure}>{children}</div>
      </div>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={toggle}
          className="-mx-1 -mb-1 inline-flex min-h-11 items-center gap-1 justify-self-start rounded-md px-1 py-1 text-xs font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-current desktop:min-h-0"
        >
          <ChevronDownIcon className={cn("size-3.5", open && "rotate-180")} aria-hidden />
          {open ? less : more}
        </button>
      )}
    </div>
  )
}
