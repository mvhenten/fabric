import { addDays, format, parseISO, startOfDay } from "date-fns"
import { AlertCircleIcon, CheckIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

import { PEOPLE, PRIORITIES, type Task, formatDate } from "./data"

type Draft = { title: string; description: string; assignee: string; priority: string; start: string; due: string }

const STEPS = [
  { title: "Task", description: "Say what needs doing.", optional: false },
  { title: "People", description: "Pick who does it and how urgent it is.", optional: false },
  { title: "Dates", description: "Plan when the work starts and ends.", optional: false },
  { title: "Review", description: "Check every choice, then create the task.", optional: false },
] as const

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

// Creating a task is a full-screen wizard (rule 6). Users move freely between steps;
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
  // A step shows its errors only once the user has moved past it (rule 11).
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
    <div className="absolute inset-0 z-30 flex flex-col bg-background" role="dialog" aria-label="New task">
      <header className="flex items-center gap-3 border-b px-6 py-3">
        <span className="text-sm text-muted-foreground">New task in Website relaunch</span>
        <span className="text-sm text-muted-foreground @lg:hidden">
          · Step {step + 1} of {STEPS.length}
        </span>
        <Button variant="ghost" size="sm" className="ml-auto" onClick={onExit}>
          <XIcon /> Exit
        </Button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col @lg:flex-row">
        <ol className="flex gap-1 border-b p-4 @lg:w-80 @lg:flex-col @lg:border-r @lg:border-b-0">
          {STEPS.map((s, index) => {
            const failed = (index === 0 || index === 2) && shown(index) !== null
            return (
              <li key={s.title} className="flex-1 @lg:flex-none">
                <button
                  type="button"
                  onClick={() => go(index)}
                  aria-current={index === step ? "step" : undefined}
                  className={cn("flex w-full gap-3 rounded-md p-2 text-left hover:bg-muted", index === step && "bg-card shadow-soft")}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-content-center rounded-full border text-xs",
                      index === step && "border-primary bg-primary text-primary-foreground",
                      failed && "border-destructive bg-destructive/10 text-destructive"
                    )}
                  >
                    {failed ? <AlertCircleIcon className="size-3.5" /> : index + 1}
                  </span>
                  <span className="hidden min-w-0 @lg:block">
                    <span className="block text-sm font-label">{s.title}</span>
                    <span className="block text-xs text-muted-foreground">{s.description}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <section className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
          <div>
            <h2 className="text-lg font-title">{STEPS[step].title}</h2>
            <p className="text-sm text-muted-foreground">{STEPS[step].description}</p>
          </div>
          {step === 0 && (
            <FieldGroup className="max-w-md">
              <Field data-invalid={!!shown(0)}>
                <FieldLabel htmlFor="new-title">Title</FieldLabel>
                <Input id="new-title" value={draft.title} onChange={set("title")} aria-invalid={!!shown(0)} autoFocus />
                <FieldDescription>A short line that says what is done when the task is done.</FieldDescription>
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
          <footer className="mt-auto flex flex-wrap items-center gap-3">
            {step > 0 && (
              <Button variant="secondary" onClick={() => go(step - 1)}>
                Back
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={() => go(step + 1)}>Next</Button>
            ) : (
              <>
                <Button disabled={blocking.length > 0} onClick={create}>
                  <CheckIcon /> Create
                </Button>
                {blocking.length > 0 && (
                  <span className="text-sm text-muted-foreground">
                    Fix {blocking.map(([index]) => `step ${Number(index) + 1}`).join(" and ")} before you create the task.
                  </span>
                )}
              </>
            )}
          </footer>
        </section>
      </div>
    </div>
  )
}
