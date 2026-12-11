import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  type ColumnDef,
  type ColumnVisibilityState,
  FlexRender,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpIcon, Columns3Icon, PanelLeftCloseIcon, PanelLeftOpenIcon, SearchIcon, XIcon } from "lucide-react"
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
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "cn"

import { type Box, type BoxFacet, type BoxQuery, fetchBoxes } from "./data"
import { StatePill, ago, navigate, number } from "./parts"

const features = tableFeatures({ columnVisibilityFeature, rowSortingFeature, rowPaginationFeature })

const columns: ColumnDef<typeof features, Box>[] = [
  { accessorKey: "id", header: "Box", cell: (info) => <span className="font-mono text-xs">{info.getValue() as string}</span> },
  { accessorKey: "session", header: "Session" },
  { accessorKey: "state", header: "State", cell: (info) => <StatePill state={info.getValue() as Box["state"]} /> },
  { accessorKey: "repo", header: "Repository" },
  { accessorKey: "persona", header: "Persona" },
  { accessorKey: "harness", header: "Harness" },
  { accessorKey: "host", header: "Host" },
  {
    accessorKey: "memoryUsed",
    header: "Memory",
    cell: (info) => `${number(info.getValue() as number, 1)} / ${info.row.original.memoryGb} GB`,
  },
  { accessorKey: "turns", header: "Turns", cell: (info) => number(info.getValue() as number) },
  { accessorKey: "lastActivity", header: "Last activity", cell: (info) => ago(info.getValue() as number) },
]

const FACETS: Array<{ key: BoxFacet; param: string; label: string }> = [
  { key: "state", param: "state", label: "State" },
  { key: "host", param: "on", label: "Host" },
  { key: "harness", param: "harness", label: "Harness" },
]

const PAGE_SIZE = 15

// The Table layout: a collapsible filter panel on the left, a large table on the right.
// The pretend server searches, filters, sorts and pages; the link holds all of it (rule 8).
export function Boxes({ params }: { params: URLSearchParams }) {
  // Filters start open on laptops and up, and closed on phones, where they would push the table down.
  const [filtersOpen, setFiltersOpen] = useState(() => window.matchMedia("(min-width: 64rem)").matches)
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({ persona: false, turns: false })
  const sortId = params.get("sort") ?? "lastActivity"
  const desc = params.get("dir") !== "asc"
  const page = Number(params.get("page") ?? 0)
  const query: BoxQuery = {
    search: params.get("q") ?? "",
    state: params.getAll("state"),
    host: params.getAll("on"),
    harness: params.getAll("harness"),
    sort: { id: sortId, desc },
    page,
    pageSize: PAGE_SIZE,
  }
  const result = useQuery({ queryKey: ["boxes", query], queryFn: () => fetchBoxes(query), placeholderData: keepPreviousData })
  const table = useTable({
    features,
    columns,
    data: result.data?.rows ?? [],
    rowCount: result.data?.total ?? 0,
    manualSorting: true,
    manualPagination: true,
    state: { sorting: [{ id: sortId, desc }], pagination: { pageIndex: page, pageSize: PAGE_SIZE }, columnVisibility },
    onSortingChange: (updater) => {
      const [next] = typeof updater === "function" ? updater([{ id: sortId, desc }]) : updater
      navigate({ sort: next?.id ?? null, dir: next && !next.desc ? "asc" : null, page: null })
    },
    onPaginationChange: (updater) => {
      const next = typeof updater === "function" ? updater({ pageIndex: page, pageSize: PAGE_SIZE }) : updater
      navigate({ page: next.pageIndex ? String(next.pageIndex) : null })
    },
    onColumnVisibilityChange: setColumnVisibility,
  })
  const toggle = (param: string, value: string) => {
    const values = params.getAll(param)
    navigate({ [param]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value], page: null })
  }
  const active = FACETS.flatMap((facet) => params.getAll(facet.param).map((value) => ({ param: facet.param, value })))
  const clear = () => navigate({ q: null, state: null, on: null, harness: null, page: null })
  const selected = params.get("box")
  return (
    <div className="flex min-h-0 flex-col gap-6 @3xl:flex-row">
      {filtersOpen && (
        <aside aria-label="Filters" className="grid shrink-0 content-start gap-5 @3xl:w-52">
          <div className="flex items-center">
            <h2 className="text-sm font-label">Filters</h2>
            <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="Hide filters" onClick={() => setFiltersOpen(false)}>
              <PanelLeftCloseIcon />
            </Button>
          </div>
          {FACETS.map((facet) => (
            <fieldset key={facet.key} className="grid gap-2">
              <legend className="mb-1 text-xs tracking-label text-faint uppercase">{facet.label}</legend>
              {result.data
                ? result.data.facets[facet.key].map(({ value, count }) => (
                    <Label key={value} className="flex items-center gap-2 font-body">
                      <Checkbox checked={params.getAll(facet.param).includes(value)} onCheckedChange={() => toggle(facet.param, value)} />
                      <span className={cn(count === 0 && "text-faint")}>{value}</span>
                      <span className="text-faint tabular-nums">({count})</span>
                    </Label>
                  ))
                : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-5" />)}
            </fieldset>
          ))}
        </aside>
      )}
      <section aria-label="Boxes" className="grid min-w-0 flex-1 content-start gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {!filtersOpen && (
            <Button variant="secondary" size="sm" onClick={() => setFiltersOpen(true)}>
              <PanelLeftOpenIcon /> Filters
            </Button>
          )}
          <div className="relative w-full max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search boxes"
              placeholder="Search by box, task, repository or persona"
              className="pl-9"
              value={query.search}
              onChange={(event) => navigate({ q: event.target.value, page: null })}
            />
          </div>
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
        {active.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {active.map(({ param, value }) => (
              <Badge
                key={param + value}
                variant="secondary"
                render={<button type="button" aria-label={`Remove the filter ${value}`} onClick={() => toggle(param, value)} />}
              >
                {value} <XIcon />
              </Badge>
            ))}
            <Button variant="link" size="sm" onClick={clear}>
              Clear filters
            </Button>
          </div>
        )}
        {result.data?.total === 0 ? (
          <Empty className="border bg-card">
            <EmptyHeader>
              <EmptyTitle>No boxes match</EmptyTitle>
              <EmptyDescription>No box fits this search and these filters.</EmptyDescription>
            </EmptyHeader>
            <Button variant="secondary" onClick={clear}>
              Clear the search and filters
            </Button>
          </Empty>
        ) : (
          <div className="max-h-[calc(100dvh-19rem)] overflow-auto rounded-lg border bg-card">
            <table className="w-full min-w-[880px] caption-bottom text-sm">
              <TableHeader className="sticky top-0 z-10 bg-card">
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id}>
                    <TableHead className="sticky left-0 z-10 w-12 bg-card text-right">#</TableHead>
                    {group.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        aria-sort={
                          header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined
                        }
                      >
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
                {result.isPending
                  ? Array.from({ length: 8 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={columns.length + 1}>
                          <Skeleton className="h-5" />
                        </TableCell>
                      </TableRow>
                    ))
                  : table.getRowModel().rows.map((row, i) => (
                      <TableRow
                        key={row.id}
                        className="cursor-pointer"
                        data-state={row.original.id === selected ? "selected" : undefined}
                        onClick={() => navigate({ box: row.original.id, tab: null }, true)}
                      >
                        <TableCell className="sticky left-0 bg-card text-right text-faint tabular-nums">
                          {page * PAGE_SIZE + i + 1}
                        </TableCell>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {cell.column.id === "session" ? (
                              // The row is clickable; the task name is also a real button for keyboards.
                              <button
                                type="button"
                                className="text-left hover:underline"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  navigate({ box: row.original.id, tab: null }, true)
                                }}
                              >
                                <FlexRender cell={cell} />
                              </button>
                            ) : (
                              <FlexRender cell={cell} />
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
              </TableBody>
            </table>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {result.data && result.data.total > 0 && (
            <span>
              Page {page + 1} of {Math.max(1, table.getPageCount())} · {number(result.data.total)} boxes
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
  )
}
