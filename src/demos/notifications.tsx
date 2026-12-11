import { CheckIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

type Notice = { id: string; day: string; type: string; text: string; action: string; read: boolean }

const NOTICES: Notice[] = [
  { id: "1", day: "Today", type: "Mentions", text: "Ada mentioned you in Billing revamp", action: "Reply", read: false },
  { id: "2", day: "Today", type: "Mentions", text: "Ada mentioned you in Billing revamp", action: "Reply", read: false },
  { id: "3", day: "Today", type: "Reviews", text: "Grace asks for a review of Search cleanup", action: "Review", read: false },
  { id: "4", day: "Yesterday", type: "Builds", text: "The nightly build failed", action: "Open the log", read: false },
  { id: "5", day: "Yesterday", type: "Builds", text: "The nightly build failed", action: "Open the log", read: false },
  { id: "6", day: "Yesterday", type: "Reviews", text: "Ken approved Inbox launch", action: "Open", read: true },
]

// The panel behind the bell. Notifications group by day, then by type; repeats merge
// into one card with a count; users mark one read, or a whole group.
export default function NotificationsSample() {
  const [notices, setNotices] = useState(NOTICES)
  const markRead = (ids: string[]) => setNotices((all) => all.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)))
  const days = [...new Set(notices.map((n) => n.day))]
  return (
    <div className="ml-auto grid max-w-sm gap-6 bg-card p-6 shadow-float">
      <h2 className="text-lg font-title">Notifications</h2>
      {days.map((day) => (
        <section key={day} className="grid gap-4">
          <h3 className="text-xs tracking-label text-faint uppercase">{day}</h3>
          {[...new Set(notices.filter((n) => n.day === day).map((n) => n.type))].map((type) => {
            const group = notices.filter((n) => n.day === day && n.type === type)
            // Merge duplicates: one card per distinct text, with how many times it came in.
            const cards = [...new Set(group.map((n) => n.text))].map((text) => group.filter((n) => n.text === text))
            return (
              <div key={type} className="grid gap-1.5">
                <div className="flex items-center text-sm">
                  <span className="font-label">{type}</span>
                  <Button variant="link" size="sm" className="ml-auto" onClick={() => markRead(group.map((n) => n.id))}>
                    Mark all read
                  </Button>
                </div>
                {cards.map((same) => (
                  <article key={same[0].id} className="grid gap-2 rounded-md bg-background p-3 text-sm shadow-xs data-[read=true]:opacity-60" data-read={same.every((n) => n.read)}>
                    <p>
                      {same[0].text} {same.length > 1 && <Badge variant="secondary">{same.length}×</Badge>}
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary">
                        {same[0].action}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => markRead(same.map((n) => n.id))}>
                        <CheckIcon /> Mark read
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
