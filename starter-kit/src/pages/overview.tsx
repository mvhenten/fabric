import { Link } from "@tanstack/react-router"

import { PageHeader } from "@/components/page-header.tsx"

import { describeChange } from "../lib/format.ts"

const TILES = [
  { label: "Active projects", value: 42, previous: 36, period: "month", to: "/projects" },
  { label: "Open incidents", value: 3, previous: 5, period: "week", to: "/projects" },
] as const

// The first page of a section is a dashboard: a few tiles, each linking to the page behind it.
export function Overview() {
  return (
    <>
      <PageHeader title="Overview" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TILES.map((tile) => (
          <Link key={tile.label} to={tile.to} className="grid gap-1 rounded-2xl bg-card p-5 shadow-soft hover:shadow-lift">
            <span className="text-sm">{tile.label}</span>
            <span className="text-3xl font-title">{new Intl.NumberFormat().format(tile.value)}</span>
            <span className="text-xs text-muted-foreground">{describeChange(tile.value, tile.previous, tile.period)}</span>
          </Link>
        ))}
      </div>
    </>
  )
}
