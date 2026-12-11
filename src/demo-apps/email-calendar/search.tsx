import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { CalendarDaysIcon, SearchIcon } from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

import { searchEvents } from "./data"

const resultClass = "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"

// The top bar's search in the calendar: it finds events, and clicking one opens it.
export function EventSearch({ goTo }: { goTo: (patch: Record<string, string | null>) => void }) {
  const [text, setText] = useState("")
  const [open, setOpen] = useState(false)
  const term = text.trim()
  const results = useQuery({
    queryKey: ["search", term],
    queryFn: () => searchEvents(term),
    enabled: term.length >= 2,
    placeholderData: keepPreviousData,
  })
  const pick = (id: string) => {
    setOpen(false)
    setText("")
    goTo({ section: "calendar", event: id, date: null })
  }
  const data = results.data

  return (
    <div
      className="relative max-w-md flex-1"
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false)
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label="Search events"
        placeholder="Search events"
        className="pl-9"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {open && term.length >= 2 && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-[70vh] overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-float ring-1 ring-foreground/10">
          {data === undefined ? (
            <p className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground"><Spinner /> Searching</p>
          ) : data.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">No event matches “{term}”. Try fewer or other words.</p>
          ) : (
            data.map((e) => (
              <button key={e.id} type="button" className={resultClass} onClick={() => pick(e.id)}>
                <CalendarDaysIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{e.title}</span>
                <span className="shrink-0 text-xs text-faint">
                  {e.start.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
