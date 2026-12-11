import { addDays } from "date-fns"

import { Gantt } from "@/components/reui/gantt/gantt"
import { GanttNav } from "@/components/reui/gantt/gantt-nav"
import type { GanttEvent, GanttResource } from "@/components/reui/gantt/gantt-types"
import { GanttView } from "@/components/reui/gantt/gantt-view"

import { STAGE_COLORS, STAGES } from "./data"
import type { ViewProps } from "./views"

// The Gantt view on ReUI's Gantt: one row per task, grouped by stage. Moving or
// resizing a bar changes the task's dates at once; clicking a bar opens the task.
export function GanttTasks({ tasks, onOpen, onChange, onCreate }: ViewProps & { onCreate: () => void }) {
  const resources: GanttResource[] = STAGES.filter((stage) => tasks.some((t) => t.stage === stage)).map((stage) => ({
    id: stage,
    title: stage,
    children: tasks.filter((t) => t.stage === stage).map((t) => ({ id: t.id, title: t.title, scheduleMode: "single" })),
  }))
  const events: GanttEvent[] = tasks.map((task) => ({
    id: task.id,
    title: task.title,
    start: task.start,
    end: addDays(task.due, 1),
    allDay: true,
    resourceId: task.id,
    color: STAGE_COLORS[task.stage],
    progress: task.progress,
  }))
  return (
    <Gantt
      events={events}
      resources={resources}
      defaultScale="quarter"
      treePanel={{ width: 240 }}
      // A bar stays on its own task's row.
      onEventUpdate={(update) => update.resourceId === undefined || update.resourceId === update.event.id}
      onEventsChange={(next) => {
        const byId = new Map(next.map((event) => [event.id, event]))
        onChange((all) =>
          all.map((task) => {
            const bar = byId.get(task.id)
            return bar ? { ...task, start: bar.start, due: addDays(bar.end, -1) } : task
          })
        )
      }}
      onEventClick={({ eventId }) => onOpen(eventId)}
      onResourceClick={({ resource }) => tasks.some((t) => t.id === resource.id) && onOpen(resource.id)}
      onCreateTask={onCreate}
      className="min-h-0 w-full flex-1 rounded-xl bg-card shadow-soft"
    >
      <GanttNav />
      <GanttView />
    </Gantt>
  )
}
