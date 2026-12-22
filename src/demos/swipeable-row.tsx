import { ArchiveIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { SwipeableRow } from "@/components/ui/swipeable-row"

const MESSAGES = ["Trip photos", "Invoice for March", "Team lunch on Friday", "Your parcel is on its way"]

// Drag a row right to archive it or left to move it to Trash, and let go. The buttons do
// the same without a swipe, and Undo brings the last message back.
export default function SwipeableRowSample() {
  const [messages, setMessages] = useState(MESSAGES)
  const [moved, setMoved] = useState<{ to: string; before: string[] } | null>(null)
  const move = (message: string, to: string) => {
    setMoved({ to, before: messages })
    setMessages(messages.filter((m) => m !== message))
  }
  return (
    <div className="grid content-start gap-3 p-4">
      <ul aria-label="Messages" className="grid gap-1">
        {messages.map((message) => {
          const archive = { label: "Archive", icon: ArchiveIcon, onAct: () => move(message, "Archive") }
          const trash = { label: "Trash", icon: Trash2Icon, destructive: true, onAct: () => move(message, "Trash") }
          return (
            <li key={message}>
              <SwipeableRow actOnRelease leading={archive} trailing={trash}>
                <div className="flex items-center gap-1 rounded-md bg-card py-1 pr-1 pl-3 select-none">
                  <span className="min-w-0 flex-1 truncate">{message}</span>
                  {[archive, trash].map((action) => (
                    <Button key={action.label} variant="ghost" className="size-11" aria-label={`${action.label}: ${message}`} onClick={action.onAct}>
                      <action.icon />
                    </Button>
                  ))}
                </div>
              </SwipeableRow>
            </li>
          )
        })}
      </ul>
      <div role="status" className="flex min-h-11 items-center justify-between gap-3 px-3">
        {moved && (
          <>
            Moved to {moved.to}
            <Button
              variant="secondary"
              className="h-11"
              onClick={() => {
                setMessages(moved.before)
                setMoved(null)
              }}
            >
              Undo
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
