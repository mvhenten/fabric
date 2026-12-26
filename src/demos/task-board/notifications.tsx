import { useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "cn"

import { RightPanel } from "../right-hand-panel"
import type { Task } from "./data"
import { PersonLink } from "./person-link"

type Note = { id: string; day: string; type: string; who?: string; text: string; taskIds: string[] }

// Notifications group by day, then by type. Repeats merge into one card that names
// how many tasks it covers.
const NOTES: Note[] = [
  { id: "n1", day: "Today", type: "Mentions", who: "Chen Wei", text: "mentioned you on Design the home page.", taskIds: ["task-6"] },
  { id: "n2", day: "Today", type: "Moves", who: "Bram de Vries", text: "moved 2 tasks to Review.", taskIds: ["task-5", "task-9"] },
  { id: "n3", day: "Yesterday", type: "Due soon", text: "Crop the hero images is due in 4 days.", taskIds: ["task-11"] },
  { id: "n4", day: "Yesterday", type: "Comments", who: "Dana Kowalski", text: "replied on Write the home page copy.", taskIds: ["task-10"] },
]

export function NotificationsPanel({
  tasks,
  view,
  onOpen,
  onClose,
}: {
  tasks: Task[]
  view: string
  onOpen: (id: string) => void
  onClose: () => void
}) {
  const [read, setRead] = useState<Set<string>>(new Set())
  const markRead = (ids: string[]) => setRead((all) => new Set([...all, ...ids]))
  const days = [...new Set(NOTES.map((note) => note.day))]
  return (
    <RightPanel title="Notifications" onClose={onClose}>
      {days.map((day) => {
        const notes = NOTES.filter((note) => note.day === day)
        return (
          <section key={day} className="grid gap-3 pt-4">
            <div className="flex items-center">
              <h3 className="font-label">{day}</h3>
              <Button variant="ghost" size="sm" className="ml-auto" onClick={() => markRead(notes.map((note) => note.id))}>
                Mark all read
              </Button>
            </div>
            {[...new Set(notes.map((note) => note.type))].map((type) => (
              <div key={type} className="grid gap-1.5">
                <p className="text-xs tracking-label text-faint uppercase">{type}</p>
                {notes
                  .filter((note) => note.type === type)
                  .map((note) => (
                    <div
                      key={note.id}
                      className={cn("grid gap-2 rounded-lg border bg-card p-3 text-sm shadow-soft", read.has(note.id) && "opacity-60")}
                    >
                      <p>
                        {note.who && <PersonLink name={note.who} view={view} />} {note.text}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {note.taskIds
                          .map((id) => tasks.find((task) => task.id === id))
                          .filter((task) => task !== undefined)
                          .map((task) => (
                            <Button key={task.id} variant="secondary" size="sm" onClick={() => onOpen(task.id)}>
                              Open {task.title}
                            </Button>
                          ))}
                        {!read.has(note.id) && (
                          <Button variant="ghost" size="sm" onClick={() => markRead([note.id])}>
                            Mark read
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            ))}
          </section>
        )
      })}
    </RightPanel>
  )
}
