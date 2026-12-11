import { ArrowDownRightIcon, ArrowUpRightIcon, CalendarRangeIcon, RotateCcwIcon } from "lucide-react"
import { useState } from "react"
import { Area, AreaChart, CartesianGrid, ReferenceArea, XAxis, YAxis } from "recharts"

import { Button } from "@/components/ui/button"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const DAYS = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  visits: 400 + Math.round(180 * Math.sin(i / 4) + i * 9),
  signups: 20 + Math.round(9 * Math.cos(i / 5) + i / 2),
}))

type Range = [number, number]
const FULL: Range = [1, 30]

// A time chart: drag across it to zoom; every chart on the page shares one range.
function TimeChart({
  title,
  dataKey,
  color,
  range,
  onZoom,
}: {
  title: string
  dataKey: "visits" | "signups"
  color: string
  range: Range
  onZoom: (range: Range) => void
}) {
  const [drag, setDrag] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const config = { [dataKey]: { label: title, color } } satisfies ChartConfig
  const data = DAYS.filter((d) => d.day >= range[0] && d.day <= range[1])
  return (
    <a href="#" className="grid min-w-0 grid-cols-1 gap-2 rounded-2xl bg-card p-5 shadow-soft">
      <span className="text-sm">{title}</span>
      <ChartContainer config={config} className="h-40 w-full select-none">
        <AreaChart
          data={data}
          onMouseDown={(state) => setDrag(Number(state?.activeLabel))}
          onMouseMove={(state) => drag !== null && setHover(Number(state?.activeLabel))}
          onMouseUp={() => {
            if (drag !== null && hover !== null && drag !== hover) onZoom([Math.min(drag, hover), Math.max(drag, hover)])
            setDrag(null)
            setHover(null)
          }}
        >
          <CartesianGrid vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} />
          <YAxis width={32} tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area dataKey={dataKey} type="monotone" stroke={`var(--color-${dataKey})`} strokeWidth={2} fill={`var(--color-${dataKey})`} fillOpacity={0.15} />
          {drag !== null && hover !== null && <ReferenceArea x1={drag} x2={hover} fill="var(--color-primary)" fillOpacity={0.1} />}
        </AreaChart>
      </ChartContainer>
    </a>
  )
}

// The three kinds of tile: a number with its change, a chart, and recent activity.
// Each tile links to the page behind it.
export default function DashboardTilesSample() {
  const [range, setRange] = useState<Range>(FULL)
  return (
    <div className="@container grid gap-4 p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm">
          <CalendarRangeIcon /> Day {range[0]} to {range[1]}
        </Button>
        <Button variant="ghost" size="sm" disabled={range === FULL} onClick={() => setRange(FULL)}>
          <RotateCcwIcon /> Reset range
        </Button>
        <span className="text-xs text-muted-foreground">Drag across a chart to zoom both.</span>
      </div>
      <div className="grid gap-4 @2xl:grid-cols-3">
        <a href="#" className="grid gap-1 rounded-2xl bg-card p-5 shadow-soft">
          <span className="text-sm">Active projects</span>
          <span className="text-3xl font-title">42</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowUpRightIcon className="size-3.5 text-success" /> 6 more than last month
          </span>
        </a>
        <a href="#" className="grid gap-1 rounded-2xl bg-card p-5 shadow-soft">
          <span className="text-sm">Open incidents</span>
          <span className="text-3xl font-title">3</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowDownRightIcon className="size-3.5 text-success" /> 2 fewer than last week
          </span>
        </a>
        <section className="grid gap-2 rounded-2xl bg-card p-5 shadow-soft">
          <span className="text-sm">Recent activity</span>
          <ul className="grid gap-1 text-sm text-muted-foreground">
            <li>Ada closed Billing revamp</li>
            <li>Ken joined Platform</li>
            <li>Grace opened Search cleanup</li>
          </ul>
          <a href="#" className="text-sm text-link">
            All activity
          </a>
        </section>
        <TimeChart title="Visits" dataKey="visits" color="var(--chart-1)" range={range} onZoom={setRange} />
        <TimeChart title="Sign-ups" dataKey="signups" color="var(--chart-2)" range={range} onZoom={setRange} />
      </div>
    </div>
  )
}
