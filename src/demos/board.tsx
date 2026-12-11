import { useState } from "react"

import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "@/components/reui/kanban"
import { Badge } from "@/components/ui/badge"

import { PanelSection, RightPanel } from "./right-hand-panel"

type Card = { id: string; title: string; owner: string }

const COLUMNS: Record<string, string> = { todo: "To do", doing: "In progress", review: "Review", done: "Done" }

// The board on ReUI's Kanban. Dragging a card to another column saves at once; field
// edits open the right-hand panel, never inside the card.
export default function BoardSample() {
  const [columns, setColumns] = useState<Record<string, Card[]>>({
    todo: [
      { id: "1", title: "Write the brief", owner: "Ada" },
      { id: "2", title: "Pick a hosting plan", owner: "Ken" },
    ],
    doing: [{ id: "3", title: "Design the sign-up", owner: "Grace" }],
    review: [{ id: "4", title: "Price page copy", owner: "Barbara" }],
    done: [{ id: "5", title: "Set up the repository", owner: "Alan" }],
  })
  const [open, setOpen] = useState<Card | null>(null)
  return (
    <div className="relative min-h-[420px] overflow-x-auto p-6">
      <Kanban value={columns} onValueChange={setColumns} getItemValue={(card) => card.id}>
        <KanbanBoard className="grid min-w-[720px] grid-cols-4 gap-4 sm:grid-cols-4">
          {Object.entries(columns).map(([column, cards]) => (
            <KanbanColumn key={column} value={column} className="rounded-lg bg-muted/60 p-3">
              <div className="mb-3 flex items-center gap-2">
                <span className="text-sm font-label">{COLUMNS[column]}</span>
                <Badge variant="outline">{cards.length}</Badge>
              </div>
              <KanbanColumnContent value={column} className="flex min-h-16 flex-col gap-2">
                {cards.map((card) => (
                  <KanbanItem key={card.id} value={card.id}>
                    <KanbanItemHandle onClick={() => setOpen(card)} className="rounded-md bg-card p-3 text-sm shadow-soft">
                      <p>{card.title}</p>
                      <p className="text-xs text-muted-foreground">{card.owner}</p>
                    </KanbanItemHandle>
                  </KanbanItem>
                ))}
              </KanbanColumnContent>
            </KanbanColumn>
          ))}
        </KanbanBoard>
        <KanbanOverlay className="rounded-md border-2 border-dashed bg-muted/10" />
      </Kanban>
      {open && (
        <RightPanel title={open.title} onClose={() => setOpen(null)}>
          <PanelSection title="Task" description="What the task is and who owns it." fields={{ Title: open.title, Owner: open.owner }} onSave={() => {}} />
        </RightPanel>
      )}
    </div>
  )
}
