import {
  type ColumnDef,
  type ColumnVisibilityState,
  FlexRender,
  columnVisibilityFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpIcon, Columns3Icon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "cn"

import { PAGE_SIZE, type Task, type TaskQuery, formatDate } from "./data"
import { PersonLink } from "./person-link"

const features = tableFeatures({ columnVisibilityFeature, rowSortingFeature })

const columns: ColumnDef<typeof features, Task>[] = [
  { accessorKey: "title", header: "Task" },
  { accessorKey: "stage", header: "Stage" },
  { accessorKey: "assignee", header: "Assignee", cell: (info) => <PersonLink name={info.row.original.assignee} view="list" /> },
  { accessorKey: "priority", header: "Priority" },
  { accessorKey: "start", header: "Start", cell: (info) => formatDate(info.getValue() as Date) },
  { accessorKey: "due", header: "Due", cell: (info) => formatDate(info.getValue() as Date) },
  {
    accessorKey: "progress",
    header: "Progress",
    cell: (info) => <Progress value={info.getValue() as number} className="w-20" aria-label="Progress" />,
  },
]

// The list view: a read-only table on TanStack Table. The pretend server sorts and
// pages; the header row and the row numbers stay pinned; a row opens the task.
export function ListTasks({
  rows,
  total,
  query,
  selectedId,
  onQuery,
  onOpen,
}: {
  rows: Task[]
  total: number
  query: TaskQuery
  selectedId: string | null
  onQuery: (patch: Partial<TaskQuery>) => void
  onOpen: (id: string) => void
}) {
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({})
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const table = useTable({
    features,
    columns,
    data: rows,
    manualSorting: true,
    state: { sorting: [query.sort], columnVisibility },
    onSortingChange: (update) => {
      const [sort] = typeof update === "function" ? update([query.sort]) : update
      onQuery({ sort: sort ?? { id: query.sort.id, desc: false }, page: 0 })
    },
    onColumnVisibilityChange: setColumnVisibility,
  })
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="min-h-0 flex-1 overflow-auto rounded-lg border bg-card">
        <table className="w-full min-w-[820px] text-sm">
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
            {table.getRowModel().rows.map((row, i) => (
              <TableRow
                key={row.id}
                className={cn("cursor-pointer", row.original.id === selectedId && "bg-muted")}
                onClick={() => onOpen(row.original.id)}
              >
                <TableCell className="sticky left-0 bg-card text-right text-faint tabular-nums">
                  {query.page * PAGE_SIZE + i + 1}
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
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
          Page {query.page + 1} of {pages} · {total} tasks
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" size="sm" className="ml-auto" />}>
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
        <Button variant="secondary" size="sm" disabled={query.page === 0} onClick={() => onQuery({ page: query.page - 1 })}>
          Previous
        </Button>
        <Button variant="secondary" size="sm" disabled={query.page + 1 >= pages} onClick={() => onQuery({ page: query.page + 1 })}>
          Next
        </Button>
      </div>
    </div>
  )
}
