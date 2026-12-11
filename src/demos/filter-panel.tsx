import { QueryClient, QueryClientProvider, keepPreviousData, useQuery } from "@tanstack/react-query"
import { PanelLeftCloseIcon, PanelLeftOpenIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"

import { fetchProjects } from "./sample-data"

type Facet = "status" | "team"

// The left panel of the Table layout. It collapses; each facet shows its count; active
// filters show at the top with a way to clear them. The server does the counting.
function FilteredList() {
  const [open, setOpen] = useState(true)
  const [filters, setFilters] = useState<Record<Facet, string[]>>({ status: [], team: [] })
  const query = { search: "", ...filters, sort: null, page: 0, pageSize: 8 }
  const result = useQuery({ queryKey: ["filtered", query], queryFn: () => fetchProjects(query), placeholderData: keepPreviousData })
  const toggle = (facet: Facet, value: string) =>
    setFilters((all) => ({
      ...all,
      [facet]: all[facet].includes(value) ? all[facet].filter((v) => v !== value) : [...all[facet], value],
    }))
  const active = (Object.keys(filters) as Facet[]).flatMap((facet) => filters[facet].map((value) => ({ facet, value })))
  return (
    <div className="flex min-h-[420px] flex-col gap-6 p-6 sm:flex-row">
      {open && (
        <aside aria-label="Filters" className="grid shrink-0 content-start gap-5 sm:w-52">
          <div className="flex items-center">
            <h3 className="text-sm font-label">Filters</h3>
            <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="Hide filters" onClick={() => setOpen(false)}>
              <PanelLeftCloseIcon />
            </Button>
          </div>
          {(["status", "team"] as const).map((facet) => (
            <fieldset key={facet} className="grid gap-2">
              <legend className="mb-1 text-xs tracking-label text-faint uppercase">{facet}</legend>
              {Object.entries(result.data?.facets[facet] ?? {}).map(([value, count]) => (
                <Label key={value} className="flex items-center gap-2 font-body">
                  <Checkbox checked={filters[facet].includes(value)} onCheckedChange={() => toggle(facet, value)} />
                  {value} <span className="text-faint">({count})</span>
                </Label>
              ))}
            </fieldset>
          ))}
        </aside>
      )}
      <section className="grid min-w-0 flex-1 content-start gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {!open && (
            <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
              <PanelLeftOpenIcon /> Filters
            </Button>
          )}
          {active.map(({ facet, value }) => (
            <Badge key={facet + value} variant="secondary" render={<button type="button" onClick={() => toggle(facet, value)} />}>
              {value} <XIcon />
            </Badge>
          ))}
          {active.length > 0 && (
            <Button variant="link" size="sm" onClick={() => setFilters({ status: [], team: [] })}>
              Clear filters
            </Button>
          )}
          <span className="ml-auto text-sm text-muted-foreground">{result.data?.total ?? "…"} projects</span>
        </div>
        <ul className="grid gap-1">
          {result.isPending
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-10" />)
            : result.data?.rows.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-md bg-card px-3 py-2 text-sm">
                  {p.name}
                  <span className="ml-auto text-muted-foreground">
                    {p.status} · {p.team}
                  </span>
                </li>
              ))}
        </ul>
      </section>
    </div>
  )
}

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false } },
})

export default function FilterPanelSample() {
  return (
    <QueryClientProvider client={client}>
      <FilteredList />
    </QueryClientProvider>
  )
}
