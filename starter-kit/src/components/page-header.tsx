import { Link } from "@tanstack/react-router"
import { Fragment, type ReactNode } from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

// Every page has a small title and a breadcrumb trail. Pages with several views add
// their tabs below. The header stays compact.
export function PageHeader({
  title,
  trail = [],
  children,
}: {
  title: string
  trail?: Array<{ label: string; to: string }>
  children?: ReactNode
}) {
  return (
    <header className="mb-8 grid gap-1">
      <Breadcrumb>
        <BreadcrumbList>
          {trail.map((crumb) => (
            <Fragment key={crumb.to}>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to={crumb.to} />}>{crumb.label}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </Fragment>
          ))}
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="text-2xl font-title leading-title">{title}</h1>
      {children}
    </header>
  )
}
