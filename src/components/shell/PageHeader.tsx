import type { ComponentType, ReactNode } from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { cn } from "cn"

// The page's primary action, such as "New message". On a phone it sits in the tab bar.
export type PrimaryAction = { label: string; icon: ComponentType; onClick: () => void }

// One step up the breadcrumb trail. A step with onClick is a link.
export type Crumb = { label: string; onClick?: () => void }

// The compact page header: a breadcrumb trail, a small title and the page's actions.
// On a phone it is one compact line: the title and any secondary actions. Back is the
// edge swipe and the back control, and the primary action moves to the tab bar.
export function PageHeader({
  trail = [],
  title,
  action,
  className,
  children,
}: {
  trail?: Crumb[]
  title: string
  action?: PrimaryAction
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3 @md:items-end", className)}>
      <div className="min-w-0 grow basis-64">
        <Breadcrumb className="mb-1 hidden @md:block">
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
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="truncate text-base font-title @md:text-xl">{title}</h1>
      </div>
      {children}
      {action && (
        <Button className="hidden @md:inline-flex" onClick={action.onClick}>
          <action.icon /> {action.label}
        </Button>
      )}
    </div>
  )
}
