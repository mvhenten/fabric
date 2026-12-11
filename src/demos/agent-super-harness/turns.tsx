import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  type ColumnDef,
  type ColumnVisibilityState,
  columnVisibilityFeature,
  FlexRender,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpIcon, Columns3Icon, PanelLeftCloseIcon, PanelLeftOpenIcon, RotateCwIcon, SearchIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { type Turn, ago, fetchTurns, money, number } from "./data"
import { Facts, PageHeader, ReadSection, StateLabel, useHarness } from "./parts"

const features = tableFeatures({ columnVisibilityFeature, rowSortingFeature, rowPaginationFeature })
const PAGE_SIZE = 12

const columns: ColumnDef<typeof features, Turn>[] = [
  { accessorKey: "id", header: "Turn", cell: (info) => <span className="font-mono text-xs">#{info.getValue() as number}</span> },
  { accessorKey: "prompt", header: "Prompt" },
  { accessorKey: "sessionTitle", header: "Session" },
  { accessorKey: "state", header: "State", cell: (info) => <StateLabel state={info.getValue() as string} /> },
  { accessorKey: "model", header: "Model" },
  { accessorKey: "started", header: "Started", cell: (info) => ago(info.getValue() as number) },
  { accessorKey: "minutes", header: "Took", cell: (info) => `${info.getValue()} min` },
  { accessorKey: "tokens", header: "Tokens", cell: (info) => number.format(info.getValue() as number) },
  { accessorKey: "cost", header: "Cost", cell: (info) => money.format(info.getValue() as number) },
]

type Facet = "tstate" | "tmodel"
const FACETS: Array<[Facet, "state" | "model", string]> = [
  ["tstate", "state", "State"],
  ["tmodel", "model", "Model"],
]

// Turns: every turn of every session in the Table layout. The pretend server searches,
// filters, sorts and pages; all of it sits in the link (rule 8).
export function TurnsSection() {
  const { link, setLink, openPanel } = useHarness()
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({ model: false })
  const search = link.get("tq") ?? ""
  const list = (key: Facet) => (link.get(key) ?? "").split(",").filter(Boolean)
  const [sortId, sortDir] = (link.get("sort") ?? "started.asc").split(".")
  const sorting = [{ id: sortId, desc: sortDir === "desc" }]
  const pagination = { pageIndex: Number(link.get("page") ?? 1) - 1, pageSize: PAGE_SIZE }
  const query = { search, state: list("tstate"), model: list("tmodel"), sort: sorting[0], page: pagination.pageIndex, pageSize: PAGE_SIZE }
  const result = useQuery({ queryKey: ["turns", query], queryFn: () => fetchTurns(query), placeholderData: keepPreviousData })
  const table = useTable({
    features,
    columns,
    data: result.data?.rows ?? [],
    rowCount: result.data?.total ?? 0,
    manualSorting: true,
    manualPagination: true,
    state: { sorting, pagination, columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: (update) => {
      const [next] = typeof update === "function" ? update(sorting) : update
      setLink({ sort: next ? `${next.id}.${next.desc ? "desc" : "asc"}` : null, page: null })
    },
    onPaginationChange: (update) => {
      const next = typeof update === "function" ? update(pagination) : update
      setLink({ page: next.pageIndex === 0 ? null : String(next.pageIndex + 1) })
    },
  })
  const toggle = (key: Facet, value: string) => {
    const now = list(key)
    const next = now.includes(value) ? now.filter((v) => v !== value) : [...now, value]
    setLink({ [key]: next.length ? next.join(",") : null, page: null })
  }
  const active = FACETS.flatMap(([key]) => list(key).map((value) => ({ key, value })))
  return (
    <div className="flex h-full min-h-0 flex-col gap-5 overflow-y-auto px-4 pt-5 pb-24 @md:px-10 @md:pt-8 @md:pb-8">
      <PageHeader trail={[["Overview", "overview"]]} title="Turns" />
      <div className="flex min-h-0 gap-6">
        {filtersOpen && (
          <aside aria-label="Filters" className="hidden w-52 shrink-0 content-start gap-5 @3xl:grid">
            <div className="flex items-center">
              <h2 className="text-sm font-label">Filters</h2>
              <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="Hide filters" onClick={() => setFiltersOpen(false)}>
                <PanelLeftCloseIcon />
              </Button>
            </div>
            {FACETS.map(([key, facet, label]) => (
              <fieldset key={key} className="grid gap-2">
                <legend className="mb-1 text-xs tracking-label text-faint uppercase">{label}</legend>
                {Object.entries(result.data?.facets[facet] ?? {}).map(([value, count]) => (
                  <Label key={value} className="flex items-center gap-2 font-body">
                    <Checkbox checked={list(key).includes(value)} onCheckedChange={() => toggle(key, value)} />
                    <span className="truncate">{value}</span> <span className="text-faint">({count})</span>
                  </Label>
                ))}
              </fieldset>
            ))}
          </aside>
        )}
        <section className="grid min-w-0 flex-1 content-start gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {!filtersOpen && (
              <Button variant="secondary" size="sm" className="hidden @3xl:inline-flex" onClick={() => setFiltersOpen(true)}>
                <PanelLeftOpenIcon /> Filters
              </Button>
            )}
            <div className="relative w-full max-w-xs">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search turns"
                placeholder="Search prompts and sessions"
                className="pl-9"
                value={search}
                onChange={(event) => setLink({ tq: event.target.value, page: null })}
              />
            </div>
            {active.map(({ key, value }) => (
              <Badge key={key + value} variant="secondary" render={<button type="button" onClick={() => toggle(key, value)} />}>
                {value} <XIcon />
              </Badge>
            ))}
            {active.length > 0 && (
              <Button variant="link" size="sm" onClick={() => setLink({ tstate: null, tmodel: null, page: null })}>
                Clear filters
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="secondary" className="ml-auto" />}>
                <Columns3Icon /> Columns
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table.getAllLeafColumns().map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(checked) => column.toggleVisibility(checked)}
                  >
                    {String(column.columnDef.header)}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="max-h-[calc(100dvh-16rem)] overflow-auto rounded-lg bg-card shadow-soft">
            <table className="w-full min-w-[960px] caption-bottom text-sm">
              <TableHeader className="sticky top-0 z-10 bg-card">
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id}>
                    <TableHead className="sticky left-0 w-12 bg-card text-right">#</TableHead>
                    {group.headers.map((header) => (
                      <TableHead key={header.id} aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined}>
                        <button type="button" className="inline-flex items-center gap-1" onClick={header.column.getToggleSortingHandler()}>
                          <FlexRender header={header} />
                          {header.column.getIsSorted() === "asc" && <ArrowUpIcon className="size-3.5" />}
                          {header.column.getIsSorted() === "desc" && <ArrowDownIcon className="size-3.5" />}
                        </button>
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {result.isPending ? (
                  Array.from({ length: 6 }, (_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={table.getVisibleLeafColumns().length + 1}>
                        <Skeleton className="h-5" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : table.getRowModel().rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={table.getVisibleLeafColumns().length + 1} className="py-10 text-center">
                      <p className="mb-2 text-muted-foreground">No turns match the search and filters.</p>
                      <Button variant="secondary" size="sm" onClick={() => setLink({ tq: null, tstate: null, tmodel: null, page: null })}>
                        Clear the search and filters
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row, i) => (
                    <TableRow key={row.id} className="cursor-pointer" onClick={() => openPanel({ kind: "turn", turn: row.original })}>
                      <TableCell className="sticky left-0 bg-card text-right text-faint tabular-nums">
                        {pagination.pageIndex * PAGE_SIZE + i + 1}
                      </TableCell>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          <FlexRender cell={cell} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </table>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {result.data && (
              <span>
                Page {pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())} · {result.data.total} turns
              </span>
            )}
            <Button variant="secondary" size="sm" className="ml-auto" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
              Previous
            </Button>
            <Button variant="secondary" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
              Next
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}

export function TurnPanel({ turn }: { turn: Turn }) {
  const { sessions, setSessions, go, openPanel } = useHarness()
  const session = sessions.find((s) => s.id === turn.session)
  const openSession = () => {
    openPanel(null)
    go("sessions", { session: turn.session })
  }
  return (
    <>
      <ReadSection title="Turn" description="What was asked, and how it went.">
        <Facts
          facts={{
            Prompt: turn.prompt,
            State: <StateLabel state={turn.state} />,
            Model: turn.model,
            Started: ago(turn.started),
            Took: `${turn.minutes} min`,
            Tokens: number.format(turn.tokens),
            Cost: money.format(turn.cost),
          }}
        />
      </ReadSection>
      <ReadSection title="Actions" description="Open the session, or run a failed turn again.">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={session === undefined} onClick={openSession}>
            Open the session
          </Button>
          <Button
            variant="secondary"
            disabled={turn.state !== "Failed" || session === undefined}
            onClick={() => {
              setSessions((all) =>
                all.map((s) =>
                  s.id === turn.session
                    ? {
                        ...s,
                        state: "Running",
                        failure: undefined,
                        ago: 0,
                        lines: [...s.lines, { id: `t${turn.id}-${Date.now()}`, from: "you", text: `Retry turn #${turn.id}: ${turn.prompt}.`, ago: 0 }],
                        script: ["Running the turn again.", "Done. This time it went through."],
                      }
                    : s
                )
              )
              openSession()
            }}
          >
            <RotateCwIcon /> Retry the turn
          </Button>
        </div>
        {turn.state !== "Failed" && <p className="text-xs text-faint">Only a failed turn can run again.</p>}
        {session === undefined && <p className="text-xs text-faint">Its session was deleted.</p>}
      </ReadSection>
    </>
  )
}
