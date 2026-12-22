import { addDays, addMonths, setHours, startOfDay, startOfWeek } from "date-fns"
import { useMemo, useState } from "react"

import { EventCalendar } from "@/components/reui/event-calendar/event-calendar"
import { EventCalendarContent } from "@/components/reui/event-calendar/event-calendar-content"
import { EventCalendarNav } from "@/components/reui/event-calendar/event-calendar-nav"
import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types"

import { PanelSection, RightPanel } from "./right-hand-panel"

const events = (anchor: Date): CalendarEvent[] => {
  const week = startOfWeek(startOfDay(anchor))
  const at = (day: number, hour: number) => setHours(addDays(week, day), hour)
  return [
    { id: "1", title: "Design review", start: at(1, 10), end: at(1, 11), color: "var(--color-chart-1)" },
    { id: "2", title: "Planning", start: at(2, 9), end: at(2, 10), color: "var(--color-chart-3)" },
    { id: "3", title: "Release", start: addDays(week, 4), end: addDays(week, 5), allDay: true, color: "var(--color-chart-2)" },
    { id: "4", title: "Retro", start: at(5, 15), end: at(5, 16), color: "var(--color-chart-4)" },
    // A monthly review across the year, so the year view has days to mark.
    ...Array.from({ length: 12 }, (_, i) => {
      const day = setHours(addMonths(week, i - 6), 14)
      return { id: `review-${i}`, title: "Monthly review", start: day, end: setHours(day, 15), color: "var(--color-chart-5)" }
    }),
  ]
}

// Every calendar is ReUI's Event Calendar. Moving an event saves at once; field edits
// open the right-hand panel.
export default function CalendarSample() {
  const defaultEvents = useMemo(() => events(new Date()), [])
  const [open, setOpen] = useState<{ title: string; start: Date; end: Date } | null>(null)
  return (
    <div className="relative">
      <EventCalendar
        defaultEvents={defaultEvents}
        defaultView="week"
        onEventClick={({ event, start, end }) => setOpen({ title: event.title, start, end })}
        onEventUpdate={() => true}
        className="h-[520px] w-full"
      >
        <EventCalendarNav />
        <EventCalendarContent />
      </EventCalendar>
      {open && (
        <RightPanel title={open.title} onClose={() => setOpen(null)}>
          <PanelSection
            title="When"
            description="The time the event takes place."
            fields={{ Starts: open.start.toLocaleString(), Ends: open.end.toLocaleString() }}
            onSave={() => {}}
          />
        </RightPanel>
      )}
    </div>
  )
}
