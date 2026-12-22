import { CardTable } from "@/components/ui/card-table"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const ROWS = [
  { repository: "acme/web", status: "Active", branch: "main", newest: "22 Dec, 09:41" },
  { repository: "acme/payments-service-with-a-long-name", status: "Failing", branch: "main", newest: "21 Dec, 17:02" },
  { repository: "acme/docs", status: "Inactive", branch: "trunk", newest: "none yet" },
]

const COLUMNS = ["Repository", "Status", "Branch", "Newest build"] as const

// Narrow the window below 640px: each row becomes a card led by its repository, with
// its status beside it and the other cells labelled below.
export default function CardTableSample() {
  return (
    <div className="p-6">
      <CardTable>
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((row) => (
              <TableRow key={row.repository}>
                <TableCell data-label="Repository" data-phone="primary">
                  {row.repository}
                </TableCell>
                <TableCell data-label="Status" data-phone="summary">
                  {row.status}
                </TableCell>
                <TableCell data-label="Branch">{row.branch}</TableCell>
                <TableCell data-label="Newest build">{row.newest}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardTable>
    </div>
  )
}
