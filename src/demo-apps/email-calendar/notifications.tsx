import { useQuery } from "@tanstack/react-query"
import { BellIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

import { EVENTS, fetchUnreadCounts } from "./data"

type Goto = (patch: Record<string, string | null>) => void

// Notifications group by type, as small stacked cards. Repeats merge into one card:
// many new messages show as one "new messages" card, not one card each.
export function NotificationsPanel({ goTo }: { goTo: Goto }) {
  const unread = useQuery({ queryKey: ["unread"], queryFn: fetchUnreadCounts })
  const [read, setRead] = useState<string[]>([])
  const next = [...EVENTS].filter((e) => !e.allDay && e.start > new Date()).sort((a, b) => a.start.getTime() - b.start.getTime())[0]

  const groups = [
    {
      id: "mail",
      title: "Mail",
      cards: [
        unread.data?.inbox
          ? { id: "inbox", text: `${unread.data.inbox} unread messages in Inbox`, action: "Open Inbox", patch: { section: null, folder: null, filter: "unread", message: null, q: null, page: null } }
          : null,
        unread.data?.support
          ? { id: "support", text: `${unread.data.support} unread in the shared Support mailbox`, action: "Open Support", patch: { section: null, folder: "support", filter: "unread", message: null, q: null, page: null } }
          : null,
      ],
    },
    {
      id: "calendar",
      title: "Calendar",
      cards: [
        next
          ? {
              id: "next",
              text: `${next.title} starts ${next.start.toLocaleString(undefined, { weekday: "long", hour: "2-digit", minute: "2-digit" })}`,
              action: "Open event",
              patch: { section: "calendar", folder: null, filter: null, message: null, event: next.id, date: null },
            }
          : null,
      ],
    },
  ]
    .map((group) => ({ ...group, cards: group.cards.filter((card) => card !== null && !read.includes(card.id)).map((card) => card!) }))
    .filter((group) => group.cards.length > 0)

  if (groups.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon"><BellIcon /></EmptyMedia>
          <EmptyTitle>You're all caught up</EmptyTitle>
          <EmptyDescription>New notifications show up here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="grid gap-6">
      <p className="text-xs font-medium text-faint">Today</p>
      {groups.map((group) => (
        <section key={group.id} className="grid gap-2" aria-label={group.title}>
          <div className="flex items-center">
            <h3 className="flex-1 font-label">{group.title}</h3>
            <Button variant="ghost" size="sm" onClick={() => setRead((all) => [...all, ...group.cards.map((c) => c.id)])}>
              Mark all read
            </Button>
          </div>
          {group.cards.map((card) => (
            <div key={card.id} className="grid gap-2 rounded-xl bg-background/60 p-3 text-sm shadow-xs">
              <p>{card.text}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => goTo(card.patch)}>{card.action}</Button>
                <Button size="sm" variant="ghost" onClick={() => setRead((all) => [...all, card.id])}>Mark read</Button>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
