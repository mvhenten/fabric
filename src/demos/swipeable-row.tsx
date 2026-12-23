import { ArchiveIcon, InboxIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { SwipeableRow } from "@/components/ui/swipeable-row"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const FOLDERS = ["Inbox", "Archive", "Trash"]
const MESSAGES = ["Trip photos", "Invoice for March", "Team lunch on Friday", "Your parcel is on its way"]

// Drag a row right to archive it or left to move it to Trash, and let go. The buttons do
// the same without a swipe. The message leaves the list, and its new folder shows it.
export default function SwipeableRowSample() {
  const [folder, setFolder] = useState("Inbox")
  const [messages, setMessages] = useState(MESSAGES.map((title) => ({ title, folder: "Inbox" })))
  const move = (title: string, to: string) => setMessages(messages.map((m) => (m.title === title ? { title, folder: to } : m)))
  const shown = messages.filter((m) => m.folder === folder)
  const elsewhere = messages.find((m) => m.folder !== folder)?.folder
  return (
    <Tabs value={folder} onValueChange={setFolder} className="gap-3 p-4">
      <TabsList aria-label="Folders" className="group-data-horizontal/tabs:h-11">
        {FOLDERS.map((name) => (
          <TabsTrigger key={name} value={name} className="px-3">
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={folder}>
        {shown.length === 0 && elsewhere ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{folder} is empty</EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="secondary" className="h-11" onClick={() => setFolder(elsewhere)}>
                Open {elsewhere}
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ul aria-label="Messages" className="grid gap-1">
            {shown.map(({ title }) => {
              const inbox = { label: "Move to Inbox", icon: InboxIcon, onAct: () => move(title, "Inbox") }
              const archive = { label: "Archive", icon: ArchiveIcon, onAct: () => move(title, "Archive") }
              const trash = { label: "Trash", icon: Trash2Icon, destructive: true, onAct: () => move(title, "Trash") }
              const leading = folder === "Inbox" ? archive : inbox
              const trailing = folder === "Trash" ? undefined : trash
              return (
                <li key={title}>
                  <SwipeableRow actOnRelease leading={leading} trailing={trailing}>
                    <div className="flex items-center gap-1 rounded-md bg-card py-1 pr-1 pl-3 select-none">
                      <span className="min-w-0 flex-1 truncate">{title}</span>
                      {[leading, trailing].map(
                        (action) =>
                          action && (
                            <Button key={action.label} variant="ghost" className="size-11" aria-label={`${action.label}: ${title}`} onClick={action.onAct}>
                              <action.icon />
                            </Button>
                          )
                      )}
                    </div>
                  </SwipeableRow>
                </li>
              )
            })}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  )
}
