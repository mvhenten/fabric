import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { CalendarDaysIcon, MailIcon, SearchIcon } from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "cn"

import { searchEverything } from "./data"

const groupClass = "px-3 pt-2 pb-1 text-xs font-medium text-faint"
const resultClass = "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"

// The top bar search finds messages and events. Results group by type, and clicking
// one opens that item.
export function TopSearch({ goTo, className }: { goTo: (patch: Record<string, string | null>) => void; className?: string }) {
  const [text, setText] = useState("")
  const [open, setOpen] = useState(false)
  const term = text.trim()
  const results = useQuery({
    queryKey: ["search", term],
    queryFn: () => searchEverything(term),
    enabled: term.length >= 2,
    placeholderData: keepPreviousData,
  })
  const pick = (patch: Record<string, string | null>) => {
    setOpen(false)
    setText("")
    goTo(patch)
  }
  const data = results.data

  return (
    <div
      className={cn("relative max-w-md flex-1", className)}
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
        aria-label="Search mail and calendar"
        placeholder="Search mail and calendar"
        className="pl-9"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {open && term.length >= 2 && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-[70vh] overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-float ring-1 ring-foreground/10">
          {data === undefined ? (
            <p className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground"><Spinner /> Searching</p>
          ) : data.messages.length + data.events.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">Nothing matches “{term}”. Try fewer or other words.</p>
          ) : (
            <>
              {data.messages.length > 0 && (
                <div role="group" aria-label="Messages">
                  <p className={groupClass}>Messages</p>
                  {data.messages.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={resultClass}
                      onClick={() =>
                        pick({ section: null, folder: m.folder === "inbox" ? null : m.folder, q: null, filter: null, page: null, message: m.id, event: null })
                      }
                    >
                      <MailIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{m.subject}</span>
                      <span className="shrink-0 text-xs text-faint">{m.from.name}</span>
                    </button>
                  ))}
                </div>
              )}
              {data.events.length > 0 && (
                <div role="group" aria-label="Events">
                  <p className={groupClass}>Events</p>
                  {data.events.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      className={resultClass}
                      onClick={() => pick({ section: "calendar", folder: null, q: null, filter: null, sort: null, page: null, message: null, event: e.id, date: null })}
                    >
                      <CalendarDaysIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{e.title}</span>
                      <span className="shrink-0 text-xs text-faint">
                        {e.start.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
