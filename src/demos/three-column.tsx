import { ArrowLeftIcon, InboxIcon } from "lucide-react"
import { useState } from "react"

import { ThreeColumn } from "@/components/shell/ThreeColumn"
import { Button } from "@/components/ui/button"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

const REQUESTS = [
  { id: "r1", title: "Access to the finance board", from: "Noor Haddad", body: "I need to read the quarterly numbers before Friday's review." },
  { id: "r2", title: "A second monitor", from: "Sam Okafor", body: "The new design work needs more room on screen." },
  { id: "r3", title: "Leave on 12 and 13 May", from: "Lena Vos", body: "Two days off for a family wedding." },
  { id: "r4", title: "A licence for the drawing app", from: "Ravi Patel", body: "The trial ends next week." },
  { id: "r5", title: "Move to the night shift", from: "Ana Costa", body: "From next month, if the rota allows it." },
]

// The three-column layout: the app's sidebar, then the list, then the open item. Drag
// the list's edge to resize it, or collapse it with its toggle; both hold after a
// reload. A phone or a portrait tablet shows the list alone, and the open item alone.
export default function ThreeColumnSample() {
  const [open, setOpen] = useState<string | null>(null)
  const request = REQUESTS.find((r) => r.id === open)

  return (
    <div className="h-[480px] wash">
      <ThreeColumn
        listTitle="Requests"
        name="sample-list"
        defaultListWidth={300}
        minListWidth={220}
        list={
          <ul className="grid gap-0.5 overflow-y-auto px-2 pb-3">
            {REQUESTS.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  aria-current={r.id === open ? "true" : undefined}
                  onClick={() => setOpen(r.id)}
                  className="grid w-full gap-0.5 rounded-md px-3 py-2.5 text-left hover:bg-card/70 aria-[current=true]:bg-card aria-[current=true]:shadow-soft"
                >
                  <span className="truncate text-sm font-medium">{r.title}</span>
                  <span className="truncate text-xs text-muted-foreground">{r.from}</span>
                </button>
              </li>
            ))}
          </ul>
        }
        item={
          request ? (
            <article className="grid max-w-2xl gap-3 p-4 desktop:p-8">
              <Button variant="ghost" size="sm" className="justify-self-start desktop:hidden" onClick={() => setOpen(null)}>
                <ArrowLeftIcon /> Requests
              </Button>
              <h2 className="text-xl font-title">{request.title}</h2>
              <p className="text-sm text-muted-foreground">From {request.from}</p>
              <p className="text-body">{request.body}</p>
            </article>
          ) : null
        }
        empty={
          <Empty className="h-full">
            <EmptyHeader>
              <EmptyMedia variant="icon"><InboxIcon /></EmptyMedia>
              <EmptyTitle>Select a request</EmptyTitle>
            </EmptyHeader>
          </Empty>
        }
      />
    </div>
  )
}
