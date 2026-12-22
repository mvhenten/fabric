import { addDays, format, parseISO, startOfDay } from "date-fns"
import { useState } from "react"

import { Wizard } from "@/components/shell/Wizard"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

import { PEOPLE, PRIORITIES, type Task, formatDate } from "./data"

type Draft = { title: string; description: string; assignee: string; priority: string; start: string; due: string }

const STEPS = [
  { title: "Task", description: "Say what needs doing." },
  { title: "Assignee and priority", description: "Pick who does it and how urgent it is." },
  { title: "Dates", description: "Plan when the work starts and ends." },
  { title: "Review", description: "Check every choice, then create the task." },
]

const day = (date: Date) => format(date, "yyyy-MM-dd")

const errorsOf = (draft: Draft) => ({
  0: draft.title.trim() === "" ? "Enter a title, for example Write the FAQ page." : null,
  2:
    draft.start === "" || draft.due === ""
      ? "Pick a start and a due date."
      : draft.due < draft.start
        ? `Pick a due date on or after the start, for example ${formatDate(parseISO(draft.start))}.`
        : null,
})

// Creating a task is a full-screen wizard. Users move freely between steps;
// Create stays disabled, with its reason, until every step is valid. Exit throws the
// draft away at once.
export function NewTaskWizard({ onCreate, onExit }: { onCreate: (task: Task) => void; onExit: () => void }) {
  const today = startOfDay(new Date())
  const [step, setStep] = useState(0)
  const [visited, setVisited] = useState(new Set([0]))
  const [draft, setDraft] = useState<Draft>({
    title: "",
    description: "",
    assignee: PEOPLE[0],
    priority: "Medium",
    start: day(today),
    due: day(addDays(today, 4)),
  })
  const errors = errorsOf(draft)
  const blocking = Object.entries(errors).filter(([, error]) => error !== null)
  // A step shows its errors only once the user has moved past it.
  const shown = (index: 0 | 2) => (visited.has(index + 1) || visited.has(3) ? errors[index] : null)
  const go = (index: number) => {
    setVisited((seen) => new Set(seen).add(index))
    setStep(index)
  }
  const set = (key: keyof Draft) => (event: { target: { value: string } }) => setDraft({ ...draft, [key]: event.target.value })
  const choose = (key: "assignee" | "priority", options: readonly string[], label: string) => (
    <Field>
      <FieldLabel htmlFor={`new-${key}`}>{label}</FieldLabel>
      <Select value={draft[key]} onValueChange={(value) => value && setDraft({ ...draft, [key]: value })}>
        <SelectTrigger id={`new-${key}`} className="w-full">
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
  const create = () =>
    onCreate({
      id: `task-${Date.now()}`,
      title: draft.title.trim(),
      description: draft.description.trim(),
      stage: "To do",
      priority: draft.priority as Task["priority"],
      assignee: draft.assignee,
      start: parseISO(draft.start),
      due: parseISO(draft.due),
      progress: 0,
    })

  return (
    <div className="absolute inset-0 z-30 flex flex-col" role="dialog" aria-label="New task">
      <Wizard
        title="New task in Website relaunch"
        steps={STEPS.map((s, index) => {
          const error = index === 0 || index === 2 ? shown(index) : null
          return { ...s, errors: error ? [error] : [] }
        })}
        activeStep={step}
        onStepChange={go}
        onExit={onExit}
        finish={{ label: "Create", onFinish: create }}
        finishBlockedReason={
          blocking.length > 0
            ? `Fix ${blocking.map(([index]) => `step ${Number(index) + 1}`).join(" and ")} before you create the task.`
            : undefined
        }
      >
        {step === 0 && (
          <FieldGroup className="max-w-md">
            <Field data-invalid={!!shown(0)}>
              <FieldLabel htmlFor="new-title">Title</FieldLabel>
              <Input id="new-title" value={draft.title} onChange={set("title")} aria-invalid={!!shown(0)} autoFocus />
              <FieldDescription>One line that says when the task is done.</FieldDescription>
              {shown(0) && <FieldError>{shown(0)}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="new-description">Description</FieldLabel>
              <Textarea id="new-description" value={draft.description} onChange={set("description")} />
            </Field>
          </FieldGroup>
        )}
        {step === 1 && (
          <FieldGroup className="max-w-md">
            {choose("assignee", PEOPLE, "Assignee")}
            {choose("priority", PRIORITIES, "Priority")}
          </FieldGroup>
        )}
        {step === 2 && (
          <FieldGroup className="max-w-md">
            <Field>
              <FieldLabel htmlFor="new-start">Start</FieldLabel>
              <Input id="new-start" type="date" value={draft.start} onChange={set("start")} />
            </Field>
            <Field data-invalid={!!shown(2)}>
              <FieldLabel htmlFor="new-due">Due</FieldLabel>
              <Input id="new-due" type="date" value={draft.due} min={draft.start} onChange={set("due")} aria-invalid={!!shown(2)} />
              {shown(2) && <FieldError>{shown(2)}</FieldError>}
            </Field>
          </FieldGroup>
        )}
        {step === 3 && (
          <dl className="grid max-w-md grid-cols-[8rem_1fr] gap-y-2 text-sm">
            {(
              [
                ["Title", draft.title],
                ["Description", draft.description],
                ["Assignee", draft.assignee],
                ["Priority", draft.priority],
                ["Start", draft.start && formatDate(parseISO(draft.start))],
                ["Due", draft.due && formatDate(parseISO(draft.due))],
                ["Stage", "To do"],
              ] as const
            ).map(([name, value]) => (
              <div key={name} className="contents">
                <dt className="text-muted-foreground">{name}</dt>
                <dd>{value || <span className="text-faint">Not set</span>}</dd>
              </div>
            ))}
          </dl>
        )}
      </Wizard>
    </div>
  )
}
