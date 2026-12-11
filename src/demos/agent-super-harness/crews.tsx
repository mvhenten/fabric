import { PanelRightOpenIcon, UsersIcon } from "lucide-react"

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
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Progress } from "@/components/ui/progress"

import { PanelSection } from "../right-hand-panel"
import type { Crew, Task, TaskStatus } from "./data"
import { Facts, ListRow, PageHeader, ReadSection, StateLabel, ThreeColumn, useHarness } from "./parts"

const COLUMNS: TaskStatus[] = ["Open", "Blocked", "Done"]

export const progress = (crew: Crew) => {
  const total = COLUMNS.reduce((sum, column) => sum + crew.tasks[column].length, 0)
  return { done: crew.tasks.Done.length, total }
}

// Crews: the list of crews beside the selected crew's board of tasks. Dragging a task
// to another column saves at once; a task opens in the right-hand panel.
export function CrewsSection() {
  const { crews, link, setLink } = useHarness()
  const selected = crews.find((c) => c.id === link.get("crew"))
  return (
    <ThreeColumn
      selected={selected !== undefined}
      back="Crews"
      onBack={() => setLink({ crew: null })}
      list={
        <>
          <h1 className="text-xl font-title">Crews</h1>
          <p className="text-sm text-muted-foreground">A foreman session and the sessions it starts, working toward one goal.</p>
          <ul className="grid gap-1">
            {crews.map((crew) => {
              const { done, total } = progress(crew)
              return (
                <ListRow key={crew.id} selected={crew.id === selected?.id} onClick={() => setLink({ crew: crew.id })}>
                  <span className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate font-label">{crew.name}</span>
                    <StateLabel state={crew.state} />
                  </span>
                  <Progress value={(done / total) * 100} aria-label={`${done} of ${total} tasks done`} />
                  <span className="text-xs text-muted-foreground">
                    {done} of {total} done · {crew.tasks.Blocked.length} blocked
                  </span>
                </ListRow>
              )
            })}
          </ul>
        </>
      }
      item={
        selected ? (
          <CrewBoard crew={selected} />
        ) : (
          <Empty className="m-auto border-0">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UsersIcon />
              </EmptyMedia>
              <EmptyTitle>Pick a crew</EmptyTitle>
              <EmptyDescription>Its tasks show here as Open, Blocked and Done.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )
      }
    />
  )
}

function CrewBoard({ crew }: { crew: Crew }) {
  const { setCrews, sessions, openPanel, panel } = useHarness()
  const foreman = sessions.find((s) => s.id === crew.foreman)
  return (
    <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-4 pt-3 pb-24 @md:px-8 @3xl:pt-6 @3xl:pb-8">
      <PageHeader trail={[["Crews", "crews"]]} title={crew.name}>
        <Button variant="secondary" aria-expanded={panel?.kind === "crew"} onClick={() => openPanel({ kind: "crew", id: crew.id })}>
          <PanelRightOpenIcon /> Details and actions
        </Button>
      </PageHeader>
      <p className="max-w-2xl text-sm text-muted-foreground">
        {crew.goal} Foreman: {foreman?.title ?? "gone"}. The subscription ends {crew.expires}.
      </p>
      <Kanban
        value={crew.tasks}
        onValueChange={(tasks) => setCrews((all) => all.map((c) => (c.id === crew.id ? { ...c, tasks: tasks as Crew["tasks"] } : c)))}
        getItemValue={(task: Task) => task.id}
      >
        <div className="overflow-x-auto">
          <KanbanBoard className="grid min-w-[640px] grid-cols-3 gap-4">
            {COLUMNS.map((column) => (
              <KanbanColumn key={column} value={column} className="rounded-lg bg-muted/60 p-3">
                <div className="mb-3 flex items-center gap-2">
                  <StateLabel state={column} />
                  <Badge variant="outline">{crew.tasks[column].length}</Badge>
                </div>
                <KanbanColumnContent value={column} className="flex min-h-16 flex-col gap-2">
                  {crew.tasks[column].map((task) => (
                    <KanbanItem key={task.id} value={task.id}>
                      <KanbanItemHandle
                        onClick={() => openPanel({ kind: "task", crew: crew.id, task: task.id })}
                        className="grid gap-1 rounded-md bg-card p-3 text-sm shadow-soft"
                      >
                        <p>{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {task.pr ? `#${task.pr} · ` : ""}
                          {task.note}
                        </p>
                      </KanbanItemHandle>
                    </KanbanItem>
                  ))}
                  {crew.tasks[column].length === 0 && <p className="px-1 text-xs text-faint">No tasks. Drag one here.</p>}
                </KanbanColumnContent>
              </KanbanColumn>
            ))}
          </KanbanBoard>
        </div>
        <KanbanOverlay className="rounded-md border-2 border-dashed bg-muted/10" />
      </Kanban>
    </div>
  )
}

export function CrewPanel({ crew }: { crew: Crew }) {
  const { setCrews, go, openPanel } = useHarness()
  const { done, total } = progress(crew)
  const setState = (state: Crew["state"]) => setCrews((all) => all.map((c) => (c.id === crew.id ? { ...c, state } : c)))
  return (
    <>
      <PanelSection
        title="Goal"
        description="What the crew works toward. The foreman reads it on every event."
        fields={{ Goal: crew.goal }}
        onSave={(_, value) => setCrews((all) => all.map((c) => (c.id === crew.id ? { ...c, goal: value } : c)))}
      />
      <ReadSection title="Subscription" description="How the foreman wakes up, and for how long.">
        <Facts
          facts={{
            State: <StateLabel state={crew.state} />,
            Repository: crew.repo,
            Ends: crew.expires,
            Progress: `${done} of ${total} tasks done`,
          }}
        />
      </ReadSection>
      <ReadSection title="Actions" description="Pause the crew to stop new events, or open its foreman.">
        <div className="flex flex-wrap gap-2">
          {crew.state === "Paused" ? (
            <Button variant="secondary" onClick={() => setState("Running")}>
              Resume the crew
            </Button>
          ) : (
            <Button variant="secondary" disabled={crew.state === "Done"} onClick={() => setState("Paused")}>
              Pause the crew
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => {
              openPanel(null)
              go("sessions", { session: crew.foreman })
            }}
          >
            Open the foreman
          </Button>
        </div>
        {crew.state === "Done" && <p className="text-xs text-faint">This crew reached its goal, so there is nothing to pause.</p>}
      </ReadSection>
    </>
  )
}

export function TaskPanel({ crew, task }: { crew: Crew; task: Task }) {
  const { setCrews, go, openPanel } = useHarness()
  const column = COLUMNS.find((c) => crew.tasks[c].includes(task)) ?? "Open"
  return (
    <>
      <PanelSection
        title="Task"
        description="What the crew session has to deliver."
        fields={{ Title: task.title, Note: task.note }}
        onSave={(name, value) =>
          setCrews((all) =>
            all.map((c) =>
              c.id !== crew.id
                ? c
                : {
                    ...c,
                    tasks: Object.fromEntries(
                      COLUMNS.map((col) => [
                        col,
                        c.tasks[col].map((t) => (t.id === task.id ? { ...t, [name === "Title" ? "title" : "note"]: value } : t)),
                      ])
                    ) as Crew["tasks"],
                  }
            )
          )
        }
      />
      <ReadSection title="Progress" description="Where the task stands on the board.">
        <Facts facts={{ Column: <StateLabel state={column} />, "Pull request": task.pr ? `#${task.pr}` : "Not yet", Crew: crew.name }} />
      </ReadSection>
      <ReadSection title="Actions" description="Open the session that works on this task.">
        <Button
          variant="secondary"
          className="justify-self-start"
          disabled={task.session === null}
          onClick={() => {
            openPanel(null)
            go("sessions", { session: task.session })
          }}
        >
          Open the session
        </Button>
        {task.session === null && <p className="text-xs text-faint">No session works on this task right now.</p>}
      </ReadSection>
    </>
  )
}
