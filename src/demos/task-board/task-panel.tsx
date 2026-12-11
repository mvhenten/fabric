import { format, parseISO } from "date-fns"
import { PencilIcon } from "lucide-react"
import { type ReactNode, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"

import { RightPanel } from "../right-hand-panel"
import { PEOPLE, PRIORITIES, STAGES, type Task, formatDate } from "./data"

// One section of the panel: a title, a one-line description and its own edit button.
// It opens read-only; in edit mode each field saves on its own (rule 4).
function Section({
  title,
  description,
  view,
  edit,
}: {
  title: string
  description: string
  view: ReactNode
  edit: ReactNode
}) {
  const [editing, setEditing] = useState(false)
  return (
    <section className="grid gap-3">
      <Separator />
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-label">{title}</h3>
          <p className="text-xs text-faint">{description}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setEditing(!editing)}>
          {editing ? "Done" : <><PencilIcon /> Edit</>}
        </Button>
      </div>
      {editing ? <FieldGroup>{edit}</FieldGroup> : <dl className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-1.5 text-sm">{view}</dl>}
    </section>
  )
}

const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="contents">
    <dt className="text-muted-foreground">{name}</dt>
    <dd>{children}</dd>
  </div>
)

function Choice({ label, value, options, onSave }: { label: string; value: string; options: readonly string[]; onSave: (v: string) => void }) {
  const id = `task-${label.toLowerCase()}`
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={(next) => next && onSave(next)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

const day = (date: Date) => format(date, "yyyy-MM-dd")

// The schedule's fields. A due date before the start does not save; the field says
// why, with an example (rule 11).
function ScheduleFields({ task, onSave }: { task: Task; onSave: (patch: Partial<Task>) => void }) {
  const [due, setDue] = useState(day(task.due))
  const invalid = due !== "" && due < day(task.start)
  return (
    <>
      <Field>
        <FieldLabel htmlFor="task-start">Start</FieldLabel>
        <Input
          id="task-start"
          type="date"
          defaultValue={day(task.start)}
          max={day(task.due)}
          onChange={(event) => event.target.value && onSave({ start: parseISO(event.target.value) })}
        />
      </Field>
      <Field data-invalid={invalid}>
        <FieldLabel htmlFor="task-due">Due</FieldLabel>
        <Input
          id="task-due"
          type="date"
          value={due}
          aria-invalid={invalid}
          onChange={(event) => setDue(event.target.value)}
          onBlur={() => !invalid && due && onSave({ due: parseISO(due) })}
        />
        {invalid && <FieldError>Pick a day on or after the start, for example {formatDate(task.start)}.</FieldError>}
      </Field>
      <Field>
        <FieldLabel htmlFor="task-progress">Progress, in percent</FieldLabel>
        <Input
          id="task-progress"
          type="number"
          min={0}
          max={100}
          step={5}
          className="w-24"
          defaultValue={task.progress}
          onBlur={(event) => onSave({ progress: Math.min(100, Math.max(0, Number(event.target.value) || 0)) })}
        />
      </Field>
    </>
  )
}

// The selected task in the right-hand panel (rule 21). It opens read-only, with an
// edit button per section.
export function TaskPanel({ task, onSave, onClose }: { task: Task; onSave: (patch: Partial<Task>) => void; onClose: () => void }) {
  return (
    <RightPanel title={task.title} description={`${task.stage} · ${task.assignee}`} onClose={onClose}>
      <Section
        key={`about-${task.id}`}
        title="About"
        description="What the task is for."
        view={
          <>
            <Row name="Title">{task.title}</Row>
            <Row name="Description">{task.description || <span className="text-faint">No description yet</span>}</Row>
          </>
        }
        edit={
          <>
            <Field>
              <FieldLabel htmlFor="task-title">Title</FieldLabel>
              <Input
                id="task-title"
                defaultValue={task.title}
                onBlur={(event) => event.target.value.trim() && onSave({ title: event.target.value.trim() })}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="task-description">Description</FieldLabel>
              <Textarea id="task-description" defaultValue={task.description} onBlur={(event) => onSave({ description: event.target.value })} />
            </Field>
          </>
        }
      />
      <Section
        key={`status-${task.id}`}
        title="Status"
        description="Where the task stands and who does it."
        view={
          <>
            <Row name="Stage">{task.stage}</Row>
            <Row name="Priority">{task.priority}</Row>
            <Row name="Assignee">{task.assignee}</Row>
          </>
        }
        edit={
          <>
            <Choice label="Stage" value={task.stage} options={STAGES} onSave={(stage) => onSave({ stage: stage as Task["stage"] })} />
            <Choice label="Priority" value={task.priority} options={PRIORITIES} onSave={(priority) => onSave({ priority: priority as Task["priority"] })} />
            <Choice label="Assignee" value={task.assignee} options={PEOPLE} onSave={(assignee) => onSave({ assignee })} />
          </>
        }
      />
      <Section
        key={`schedule-${task.id}`}
        title="Schedule"
        description="When the work happens and how far along it is."
        view={
          <>
            <Row name="Start">{formatDate(task.start)}</Row>
            <Row name="Due">{formatDate(task.due)}</Row>
            <Row name="Progress">
              <span className="flex items-center gap-3">
                <Progress value={task.progress} className="w-32" aria-label="Progress" />
                {task.progress}%
              </span>
            </Row>
          </>
        }
        edit={<ScheduleFields task={task} onSave={onSave} />}
      />
    </RightPanel>
  )
}
