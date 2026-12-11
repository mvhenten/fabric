import type { ReactNode } from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { cn } from "cn"

// One step up the breadcrumb trail. A step with an href is a link.
export type Crumb = { label: string; href?: string }

// A page header, only for what the layout doesn't already show, such as the open
// project's name or the selected item's title, with that item's actions. Most pages
// have none: the sidebar and the list already say where the user is.
//
// On a detail page it is the title bar (see Layouts, Detail page): the title with the
// trail under it, then the page's views, and the actions on the right. Phones leave
// the trail out and put the views on their own line.
export function PageHeader({
  title,
  trail = [],
  views,
  className,
  children,
}: {
  title: string
  trail?: Crumb[]
  views?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-3 @md:flex-nowrap", className)}>
      <div className="grid min-w-0 gap-0.5">
        <h1 className="truncate text-base font-title @md:text-xl">{title}</h1>
        {trail.length > 0 && (
          <Breadcrumb className="hidden overflow-hidden @md:block">
            <BreadcrumbList className="flex-nowrap text-xs whitespace-nowrap">
              {trail.map((crumb) => (
                <span key={crumb.label} className="contents">
                  <BreadcrumbItem>
                    {crumb.href ? <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink> : crumb.label}
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </span>
              ))}
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        )}
      </div>
      {views && <div className="order-last w-full @md:order-none @md:w-auto @md:shrink-0">{views}</div>}
      {children && <div className="ml-auto flex shrink-0 items-center gap-2">{children}</div>}
    </div>
  )
}
