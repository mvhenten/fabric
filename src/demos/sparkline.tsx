import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react"

import { Sparkline } from "@/components/ui/sparkline"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const VISITS = [120, 132, 128, 145, 139, 158, 164]
const SIGNUPS = [8, 11, 9, 14, 12, 10, 16]
const INCIDENTS = [5, 4, null, 3, 3, 2, 2]

// A tiny inline trend line: beside the number in a dashboard tile, and in a
// table cell. Missing values leave a gap, a single point draws a dot.
export default function SparklineSample() {
  return (
    <div className="@container grid gap-4 p-6">
      <div className="grid gap-4 @2xl:grid-cols-3">
        <section className="grid content-start gap-1 rounded-2xl bg-card p-5 shadow-soft">
          <span className="text-sm">Visits</span>
          <span className="text-3xl font-title">1,284</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowUpRightIcon className="size-3.5 text-success" /> 6 more than last week
          </span>
          <Sparkline data={VISITS} className="mt-2 h-10 w-full" />
        </section>
        <section className="grid content-start gap-1 rounded-2xl bg-card p-5 shadow-soft">
          <span className="text-sm">Sign-ups</span>
          <span className="text-3xl font-title">96</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowUpRightIcon className="size-3.5 text-success" /> 12 more than last week
          </span>
          <Sparkline data={SIGNUPS} className="mt-2 h-10 w-full" color="var(--fabric-chart-3)" />
        </section>
        <section className="grid content-start gap-1 rounded-2xl bg-card p-5 shadow-soft">
          <span className="text-sm">Open incidents</span>
          <span className="text-3xl font-title">2</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowDownRightIcon className="size-3.5 text-success" /> 3 fewer than last week
          </span>
          <Sparkline data={INCIDENTS} className="mt-2 h-10 w-full" color="var(--fabric-bad)" />
        </section>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table className="min-w-[560px]">
          <TableHeader>
            <TableRow>
              <TableHead>Project</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Trend</TableHead>
              <TableHead className="text-right">Budget</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Billing revamp</TableCell>
              <TableCell>Ada</TableCell>
              <TableCell>
                <Sparkline data={[4, 6, 5, 9, 8, 12, 11]} className="h-6 w-28" />
              </TableCell>
              <TableCell className="text-right tabular-nums">€42,000</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Search cleanup</TableCell>
              <TableCell>Grace</TableCell>
              <TableCell>
                <Sparkline data={[9, 8, 8, 6, 5, 5, 3]} className="h-6 w-28" color="var(--fabric-bad)" />
              </TableCell>
              <TableCell className="text-right tabular-nums">€18,500</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Platform migration</TableCell>
              <TableCell>Ken</TableCell>
              <TableCell>
                <Sparkline data={[7, 7, 7, 7, 7, 7, 7]} className="h-6 w-28" color="var(--fabric-warn)" />
              </TableCell>
              <TableCell className="text-right tabular-nums">€61,000</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Onboarding revamp</TableCell>
              <TableCell>Ada</TableCell>
              <TableCell>
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sparkline data={[12]} className="h-6 w-28" /> Just started
                </span>
              </TableCell>
              <TableCell className="text-right tabular-nums">€7,200</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Mobile offline mode</TableCell>
              <TableCell>Grace</TableCell>
              <TableCell>
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sparkline data={[]} className="h-6 w-28" />
                  <MinusIcon className="size-3.5" /> No data yet
                </span>
              </TableCell>
              <TableCell className="text-right tabular-nums">€33,800</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
