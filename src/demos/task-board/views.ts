import type { Task } from "./data"

// What every view of the board gets: the tasks the filters leave, the open task, and
// one way to change tasks, which saves at once (rule 4).
export type ViewProps = {
  tasks: Task[]
  selectedId: string | null
  onOpen: (id: string) => void
  onChange: (update: (all: Task[]) => Task[]) => void
}
