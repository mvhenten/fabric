import type { ReactNode } from "react"

import { cn } from "cn"

// A page header, only for what the layout doesn't already show, such as the open
// project's name or the selected item's title, with that item's actions. Most pages
// have none: the sidebar and the list already say where the user is.
export function PageHeader({ title, className, children }: { title: string; className?: string; children?: ReactNode }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <h1 className="min-w-0 grow basis-64 truncate text-base font-title @md:text-xl">{title}</h1>
      {children}
    </div>
  )
}
