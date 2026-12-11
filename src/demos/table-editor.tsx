import { type ColumnDef, useTable } from "@tanstack/react-table"
import { RotateCwIcon } from "lucide-react"
import { useMemo, useState } from "react"

import {
  DataGrid,
  type DataGridCellsChangeDetails,
  DataGridContainer,
  type DataGridFeatures,
  dataGridFeatures,
} from "@/components/reui/data-grid/data-grid"
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area"
import { DataGridTable } from "@/components/reui/data-grid/data-grid-table"
import { Button } from "@/components/ui/button"

type Line = { id: string; item: string; quantity: number; price: number }

const LINES: Line[] = [
  { id: "1", item: "Laptop stand", quantity: 4, price: 39 },
  { id: "2", item: "USB-C hub", quantity: 10, price: 25 },
  { id: "3", item: "Monitor arm", quantity: 2, price: 89 },
  { id: "4", item: "Desk lamp", quantity: 6, price: 45 },
]

type Failed = { rowId: string; columnId: string; value: unknown }

// Pretend server: refuses a quantity over 99, so the sample can show a failed save.
const saveCell = async (change: Failed) => {
  await new Promise((resolve) => setTimeout(resolve, 200))
  if (change.columnId === "quantity" && Number(change.value) > 99) throw new Error("over limit")
}

// A spreadsheet-style grid on ReUI's Data Grid. Each cell edit saves at once, as one
// atomic change (rule 4). A failed save shows on the cell, with a retry.
export default function TableEditorSample() {
  const [lines, setLines] = useState(LINES)
  const [failed, setFailed] = useState<Failed[]>([])

  const write = (change: Failed) => {
    setLines((rows) => rows.map((r) => (r.id === change.rowId ? { ...r, [change.columnId]: change.value } : r)))
    setFailed((all) => all.filter((f) => !(f.rowId === change.rowId && f.columnId === change.columnId)))
    saveCell(change).catch(() => setFailed((all) => [...all, change]))
  }

  const failedAt = (rowId: string, columnId: string) =>
    failed.find((f) => f.rowId === rowId && f.columnId === columnId)

  const columns = useMemo<ColumnDef<DataGridFeatures, Line>[]>(
    () => [
      { accessorKey: "item", header: "Item", size: 220, meta: { cellEdit: { control: "text" } } },
      {
        accessorKey: "quantity",
        header: "Quantity",
        size: 200,
        meta: { cellEdit: { control: "text", parse: (raw) => (/^\d+$/.test(raw) ? Number(raw) : undefined) } },
        cell: ({ row, getValue }) => {
          const failure = failedAt(row.original.id, "quantity")
          return (
            <span className="flex items-center gap-2">
              {getValue() as number}
              {failure && (
                <>
                  <span className="text-xs text-destructive">Not saved: the limit is 99.</span>
                  <Button size="icon-xs" variant="ghost" aria-label="Retry" onClick={() => write(failure)}>
                    <RotateCwIcon />
                  </Button>
                </>
              )}
            </span>
          )
        },
      },
      {
        accessorKey: "price",
        header: "Price (€)",
        size: 120,
        meta: { cellEdit: { control: "text", parse: (raw) => (Number.isNaN(Number(raw)) ? undefined : Number(raw)) } },
      },
    ],
    [failed]
  )

  const table = useTable({ features: dataGridFeatures, columns, data: lines, getRowId: (row: Line) => row.id })

  return (
    <div className="grid gap-3 p-6">
      <p className="text-sm text-muted-foreground">
        Double-click a cell, or select it and start typing. Try a quantity over 99 to see a failed save.
      </p>
      <DataGrid
        table={table}
        recordCount={lines.length}
        tableLayout={{ cellSelection: true, cellBorder: false, rowBorder: false, headerBorder: false }}
        getCellStatus={(row, columnId) => (failedAt(row.id, columnId) ? "invalid" : undefined)}
        onCellsChange={(details: DataGridCellsChangeDetails<Line>) =>
          details.changes.forEach((change) => write({ rowId: change.rowId, columnId: change.columnId, value: change.value }))
        }
      >
        <DataGridContainer>
          <DataGridScrollArea>
            <DataGridTable />
          </DataGridScrollArea>
        </DataGridContainer>
      </DataGrid>
    </div>
  )
}
