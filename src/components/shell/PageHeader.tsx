import type { ReactNode } from "react"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { cn } from "cn"

// One step up a breadcrumb trail. A step with onClick is a link.
export type Crumb = { label: string; onClick?: () => void }

// A page header, only for what the layout doesn't already show, such as the open
// project's name or the selected item's title, with that item's actions. Most pages
// have none: the sidebar and the list already say where the user is. A trail, only
// past three layers of navigation, sits on the title's line, right before it. Phones
// leave it out.
export function PageHeader({
  title,
  trail = [],
  className,
  children,
}: {
  title: string
  trail?: Crumb[]
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <div className="flex min-w-0 grow basis-64 items-baseline gap-1.5">
        {trail.length > 0 && (
          <Breadcrumb className="hidden shrink-0 @md:block">
            <BreadcrumbList className="flex-nowrap">
              {trail.map((crumb) => (
                <span key={crumb.label} className="contents">
                  <BreadcrumbItem>
                    {crumb.onClick ? (
                      <BreadcrumbLink render={<button type="button" onClick={crumb.onClick} />}>{crumb.label}</BreadcrumbLink>
                    ) : (
                      crumb.label
                    )}
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </span>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        )}
        <h1 className="min-w-0 truncate text-base font-title @md:text-xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}
