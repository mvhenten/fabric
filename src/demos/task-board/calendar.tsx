import { addDays, differenceInCalendarDays } from "date-fns"

import { EventCalendar } from "@/components/reui/event-calendar/event-calendar"
import { EventCalendarContent } from "@/components/reui/event-calendar/event-calendar-content"
import { EventCalendarNav } from "@/components/reui/event-calendar/event-calendar-nav"
import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types"

import { STAGE_COLORS } from "./data"
import type { ViewProps } from "./views"

// The calendar view on ReUI's Event Calendar: each task sits on its due date. Moving
// a task to another day moves its whole schedule at once; clicking it opens the task.
export function CalendarTasks({ tasks, onOpen, onChange }: ViewProps) {
  const events: CalendarEvent[] = tasks.map((task) => ({
    id: task.id,
    title: task.title,
    start: task.due,
    end: addDays(task.due, 1),
    allDay: true,
    color: STAGE_COLORS[task.stage],
    resizable: false,
  }))
  return (
    <EventCalendar
      events={events}
      defaultView="month"
      views={["month", "week", "agenda"]}
      onEventsChange={(next) => {
        const byId = new Map(next.map((event) => [event.id, event]))
        onChange((all) =>
          all.map((task) => {
            const event = byId.get(task.id)
            if (!event) return task
            const days = differenceInCalendarDays(event.start, task.due)
            return { ...task, start: addDays(task.start, days), due: addDays(task.due, days) }
          })
        )
      }}
      onEventClick={({ eventId }) => onOpen(eventId)}
      className="min-h-0 w-full flex-1 rounded-xl bg-card shadow-soft"
    >
      <EventCalendarNav />
      <EventCalendarContent />
    </EventCalendar>
  )
}
