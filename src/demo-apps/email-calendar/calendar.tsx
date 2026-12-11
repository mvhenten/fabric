import { CalendarDaysIcon } from "lucide-react"
import type { Dispatch, SetStateAction } from "react"

import { EventCalendar } from "@/components/reui/event-calendar/event-calendar"
import { EventCalendarContent } from "@/components/reui/event-calendar/event-calendar-content"
import { EventCalendarNav } from "@/components/reui/event-calendar/event-calendar-nav"
import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"

import { PanelSection, RightPanel } from "../../demos/right-hand-panel"
import { CALENDARS, type CalendarId, type EventData } from "./data"
import type { useUrlState } from "./url-state"

type Events = CalendarEvent<EventData>[]
type UrlState = ReturnType<typeof useUrlState>

const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

// The week calendar is ReUI's Event Calendar, as it comes. Dragging or resizing an
// event saves at once (rule 3); a selected event opens in the right-hand panel.
export function CalendarPage({
  params,
  navigate,
  events,
  setEvents,
  shown,
  setShown,
  panelOpen,
}: UrlState & {
  events: Events
  setEvents: Dispatch<SetStateAction<Events>>
  shown: CalendarId[]
  setShown: Dispatch<SetStateAction<CalendarId[]>>
  panelOpen: boolean
}) {
  const selectedId = params.get("event")
  const selected = panelOpen ? undefined : events.find((e) => e.id === selectedId)
  const visible = events.filter((e) => shown.includes(e.data!.calendar))
  const dateParam = params.get("date")
  // A link to an event opens the week it is in.
  const date = dateParam ? new Date(`${dateParam}T00:00`) : (events.find((e) => e.id === selectedId)?.start ?? new Date())
  const save = (id: string, patch: Partial<CalendarEvent<EventData>>) =>
    setEvents((all) => all.map((e) => (e.id === id ? { ...e, ...patch } : e)))

  return (
    <div className="flex h-full min-h-0 flex-col px-4 pt-2 md:px-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>Northwind</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Calendar</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="mt-1 mb-3 text-xl font-title">Calendar</h1>
      {visible.length === 0 ? (
        <Empty className="flex-1">
          <EmptyHeader>
            <EmptyMedia variant="icon"><CalendarDaysIcon /></EmptyMedia>
            <EmptyTitle>Every calendar is hidden</EmptyTitle>
            <EmptyDescription>Turn a calendar back on in the sidebar to see its events.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" onClick={() => setShown(CALENDARS.map((c) => c.id))}>Show every calendar</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <EventCalendar<EventData>
          events={visible}
          onEventsChange={(next) => setEvents((all) => all.map((e) => next.find((n) => n.id === e.id) ?? e))}
          onEventUpdate={() => true}
          onEventClick={({ event }) => navigate({ event: event.id })}
          defaultView={window.innerWidth < 768 ? "day" : "week"}
          views={["day", "week", "month", "agenda"]}
          defaultDate={date}
          onDateChange={(next) => navigate({ date: isoDay(next) }, { replace: true })}
          weekStartsOn={1}
          dayStartHour={7}
          dayEndHour={20}
          defaultInteractions={{ selectSlot: false }}
          className="isolate min-h-0 w-full flex-1 pb-4"
        >
          <EventCalendarNav />
          <EventCalendarContent />
        </EventCalendar>
      )}

      {selected && <EventPanel event={selected} onSave={(patch) => save(selected.id, patch)} onClose={() => navigate({ event: null })} />}
    </div>
  )
}

const when = (event: CalendarEvent<EventData>) =>
  event.allDay
    ? event.start.toLocaleDateString(undefined, { dateStyle: "full" })
    : `${event.start.toLocaleString(undefined, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} – ${event.end.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`

function EventPanel({
  event,
  onSave,
  onClose,
}: {
  event: CalendarEvent<EventData>
  onSave: (patch: Partial<CalendarEvent<EventData>>) => void
  onClose: () => void
}) {
  const data = event.data!
  const calendar = CALENDARS.find((c) => c.id === data.calendar)!
  return (
    <RightPanel title={event.title} description={`${calendar.label} calendar`} onClose={onClose}>
      <section className="grid gap-3">
        <Separator />
        <div>
          <h3 className="font-label">When</h3>
          <p className="text-xs text-faint">Drag the event on the calendar to move it, or its edge to change its length.</p>
        </div>
        <p className="text-sm">{when(event)}</p>
      </section>
      {/* Each field saves on its own as the user leaves it (rule 4). */}
      <PanelSection
        key={`${event.id}-details`}
        title="Details"
        description="What the event is and where it takes place."
        fields={{ Title: event.title, Location: data.location || "None", Notes: data.notes || "None" }}
        onSave={(name, value) =>
          onSave(name === "Title" ? { title: value } : { data: { ...data, [name.toLowerCase()]: value === "None" ? "" : value } })
        }
      />
      <section className="grid gap-3">
        <Separator />
        <div>
          <h3 className="font-label">People</h3>
          <p className="text-xs text-faint">Who is invited besides you.</p>
        </div>
        <p className="text-sm">{data.people.length ? data.people.join(", ") : "Only you."}</p>
      </section>
    </RightPanel>
  )
}
