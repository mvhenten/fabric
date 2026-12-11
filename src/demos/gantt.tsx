import { addDays, startOfDay, startOfWeek } from "date-fns"
import { useMemo, useState } from "react"

import { Gantt } from "@/components/reui/gantt/gantt"
import { GanttNav } from "@/components/reui/gantt/gantt-nav"
import type { GanttEvent, GanttResource } from "@/components/reui/gantt/gantt-types"
import { GanttView } from "@/components/reui/gantt/gantt-view"

import { PanelSection, RightPanel } from "./right-hand-panel"

const RESOURCES: GanttResource[] = [
  { id: "design", title: "Design", children: [{ id: "research", title: "Research" }, { id: "mockups", title: "Mock-ups" }] },
  { id: "build", title: "Build", children: [{ id: "frontend", title: "Frontend" }, { id: "backend", title: "Backend" }] },
]

const bars = (anchor: Date): GanttEvent[] => {
  const week = startOfWeek(startOfDay(anchor))
  const bar = (resourceId: string, title: string, from: number, days: number, color: string, progress?: number) => ({
    id: resourceId,
    title,
    start: addDays(week, from),
    end: addDays(week, from + days),
    allDay: true,
    color,
    resourceId,
    progress,
  })
  return [
    bar("research", "Research", -5, 4, "var(--color-chart-1)", 100),
    bar("mockups", "Mock-ups", -1, 5, "var(--color-chart-2)", 40),
    bar("frontend", "Frontend", 3, 8, "var(--color-chart-3)", 10),
    bar("backend", "Backend", 2, 6, "var(--color-chart-4)"),
  ]
}

// The board's Gantt view on ReUI's Gantt. Users drag and resize bars, and each change
// saves at once; field edits open the right-hand panel.
export default function GanttSample() {
  const defaultEvents = useMemo(() => bars(new Date()), [])
  const [open, setOpen] = useState<{ title: string; start: Date; end: Date } | null>(null)
  return (
    <div className="relative">
      <Gantt
        defaultEvents={defaultEvents}
        resources={RESOURCES}
        defaultScale="month"
        treePanel={{ width: 180 }}
        onEventUpdate={() => true}
        onEventClick={({ event, start, end }) => setOpen({ title: event.title, start, end })}
        className="h-[420px] w-full"
      >
        <GanttNav />
        <GanttView />
      </Gantt>
      {open && (
        <RightPanel title={open.title} onClose={() => setOpen(null)}>
          <PanelSection
            title="Schedule"
            description="When the work starts and ends."
            fields={{ Start: open.start.toLocaleDateString(), End: open.end.toLocaleDateString() }}
            onSave={() => {}}
          />
        </RightPanel>
      )}
    </div>
  )
}
