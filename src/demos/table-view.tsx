import { QueryClient, QueryClientProvider, keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  type ColumnDef,
  FlexRender,
  type PaginationState,
  type SortingState,
  type ColumnVisibilityState,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpIcon, Columns3Icon, SearchIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { PanelSection, RightPanel } from "./right-hand-panel"
import { type Project, fetchProjects } from "./sample-data"

const features = tableFeatures({ columnVisibilityFeature, rowSortingFeature, rowPaginationFeature })

const money = new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })

const columns: ColumnDef<typeof features, Project>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "owner", header: "Owner" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "team", header: "Team" },
  { accessorKey: "region", header: "Region" },
  { accessorKey: "started", header: "Started", cell: (info) => new Date(info.getValue() as string).toLocaleDateString() },
  { accessorKey: "budget", header: "Budget", cell: (info) => money.format(info.getValue() as number) },
]

// A read-only table on TanStack Table. The server searches, sorts and pages; the
// header row stays pinned, the row number column stays pinned on sideways scrolls,
// and a selected row opens in the right-hand panel.
function ProjectTable() {
  const [search, setSearch] = useState("")
  const [sorting, setSorting] = useState<SortingState>([{ id: "name", desc: false }])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({})
  const [selected, setSelected] = useState<Project | null>(null)
  const query = {
    search,
    status: [],
    team: [],
    sort: sorting[0] ?? null,
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
  }
  const result = useQuery({
    queryKey: ["projects", query],
    queryFn: () => fetchProjects(query),
    placeholderData: keepPreviousData,
  })
  const table = useTable({
    features,
    columns,
    data: result.data?.rows ?? [],
    rowCount: result.data?.total ?? 0,
    manualSorting: true,
    manualPagination: true,
    state: { sorting, pagination, columnVisibility },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
  })
  return (
    <div className="@container relative grid gap-3 p-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-xs">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search projects"
            placeholder="Search projects"
            className="pl-9"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPagination({ ...pagination, pageIndex: 0 })
            }}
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
      <div className="max-h-80 overflow-auto rounded-lg bg-card shadow-soft">
        <table className="w-full min-w-[720px] caption-bottom text-sm">
          <TableHeader className="sticky top-0 z-10 bg-card">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                <TableHead className="sticky left-0 w-12 bg-card text-right">#</TableHead>
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1"
                      onClick={header.column.getToggleSortingHandler()}
                    >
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
              ? Array.from({ length: 5 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={columns.length + 1}>
                      <Skeleton className="h-5" />
                    </TableCell>
                  </TableRow>
                ))
              : table.getRowModel().rows.map((row, i) => (
                  <TableRow key={row.id} className="cursor-pointer" onClick={() => setSelected(row.original)}>
                    <TableCell className="sticky left-0 bg-card text-right text-faint tabular-nums">
                      {pagination.pageIndex * pagination.pageSize + i + 1}
                    </TableCell>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </table>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {result.data && (
          <span>
            Page {pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())} · {result.data.total} projects
          </span>
        )}
        <Button variant="secondary" size="sm" className="ml-auto" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
          Previous
        </Button>
        <Button variant="secondary" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
          Next
        </Button>
      </div>
      {selected && (
        <RightPanel title={selected.name} description={`${selected.team} · ${selected.region}`} onClose={() => setSelected(null)}>
          <PanelSection
            title="Ownership"
            description="Who runs the project."
            fields={{ Owner: selected.owner, Team: selected.team }}
            onSave={() => {}}
          />
          <PanelSection
            title="Money"
            description="What the project may spend."
            fields={{ Budget: money.format(selected.budget) }}
            onSave={() => {}}
          />
        </RightPanel>
      )}
    </div>
  )
}

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false } },
})

export default function TableViewSample() {
  return (
    <QueryClientProvider client={client}>
      <ProjectTable />
    </QueryClientProvider>
  )
}
