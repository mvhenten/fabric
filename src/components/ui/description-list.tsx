import type { CSSProperties, ReactNode } from "react"

import { cn } from "cn"

export type Description = { label: string; value: ReactNode }

// Label and value rows. The labels form a column on a wide screen; on a phone each
// label sits above its value. Long values wrap instead of widening the page.
export function DescriptionList({
  items,
  labelWidth = "10rem",
  className,
}: {
  items: Description[]
  /** The label column on a wide screen, such as "14rem" for long labels. */
  labelWidth?: string
  className?: string
}) {
  return (
    <dl
      style={{ "--label-width": labelWidth } as CSSProperties}
      className={cn("grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[var(--label-width)_minmax(0,1fr)]", className)}
    >
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="min-w-0 wrap-anywhere max-sm:mb-1">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
