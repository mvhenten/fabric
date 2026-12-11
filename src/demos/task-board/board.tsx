import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "@/components/reui/kanban"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "cn"

import { type Stage, STAGE_COLORS, STAGES, type Task, formatDate, initials } from "./data"
import type { ViewProps } from "./views"

// The board on ReUI's Kanban. Dragging a card to another column changes its stage at
// once (rule 4); clicking a card opens it in the right-hand panel.
export function BoardView({ tasks, selectedId, onOpen, onChange }: ViewProps) {
  const columns = Object.fromEntries(STAGES.map((stage) => [stage, tasks.filter((t) => t.stage === stage)])) as Record<
    Stage,
    Task[]
  >
  // The board only holds the tasks the filters leave; the others keep their place.
  const move = (next: Record<string, Task[]>) =>
    onChange((all) => {
      const shown = Object.entries(next).flatMap(([stage, cards]) => cards.map((card) => ({ ...card, stage: stage as Stage })))
      const ids = new Set(shown.map((task) => task.id))
      return [...shown, ...all.filter((task) => !ids.has(task.id))]
    })
  return (
    <Kanban value={columns} onValueChange={move} getItemValue={(task) => task.id} className="min-h-0 flex-1">
      <KanbanBoard className="grid h-full grid-cols-[repeat(5,minmax(13rem,1fr))] gap-4 overflow-x-auto pb-4 sm:grid-cols-[repeat(5,minmax(13rem,1fr))]">
        {STAGES.map((stage) => (
          <KanbanColumn key={stage} value={stage} className="flex min-h-0 flex-col rounded-xl bg-muted/50 p-3">
            <div className="mb-3 flex items-center gap-2 px-1">
              <span className="size-2 rounded-full" style={{ background: STAGE_COLORS[stage] }} />
              <h2 className="text-sm font-label">{stage}</h2>
              <Badge variant="outline">{columns[stage].length}</Badge>
            </div>
            <KanbanColumnContent value={stage} className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto">
              {columns[stage].map((task) => (
                <KanbanItem key={task.id} value={task.id}>
                  <KanbanItemHandle
                    onClick={() => onOpen(task.id)}
                    className={cn(
                      "grid gap-2 rounded-lg bg-card p-3 text-sm shadow-soft outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      task.id === selectedId && "ring-2 ring-primary"
                    )}
                  >
                    <p>{task.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Avatar size="sm">
                        <AvatarFallback>{initials(task.assignee)}</AvatarFallback>
                      </Avatar>
                      <span className="whitespace-nowrap">Due {formatDate(task.due)}</span>
                      <Badge variant={task.priority === "Urgent" ? "default" : "secondary"} className="ml-auto">
                        {task.priority}
                      </Badge>
                    </div>
                  </KanbanItemHandle>
                </KanbanItem>
              ))}
            </KanbanColumnContent>
          </KanbanColumn>
        ))}
      </KanbanBoard>
      <KanbanOverlay className="rounded-lg border-2 border-dashed bg-muted/10" />
    </Kanban>
  )
}
