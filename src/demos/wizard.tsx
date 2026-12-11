import { AlertCircleIcon, CheckIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

type Draft = { name: string; repository: string; description: string; members: string }

const STEPS = [
  { title: "Project", description: "Name the project and point it at its code.", optional: false },
  { title: "Team", description: "Invite the people who work on it.", optional: true },
  { title: "Review", description: "Check every choice, then create the project.", optional: false },
] as const

const errorsOf = (draft: Draft): Partial<Record<keyof Draft, string>> => ({
  ...(draft.name.trim() === "" && { name: "Enter a name, for example Website relaunch." }),
  ...(!/^[\w.-]+\/[\w.-]+$/.test(draft.repository) && {
    repository: "Enter an owner and a name, for example mvhenten/fabric.",
  }),
})

// A full-screen flow of numbered steps. Users move freely between steps; the last step
// sums up every choice and holds Create, disabled with its reason until all is valid.
export default function WizardSample() {
  const [step, setStep] = useState(0)
  const [visited, setVisited] = useState<Set<number>>(new Set([0]))
  const [draft, setDraft] = useState<Draft>({ name: "", repository: "", description: "", members: "" })
  const [created, setCreated] = useState(false)
  const errors = errorsOf(draft)
  const stepHasErrors = (index: number) => index === 0 && visited.has(1) && Object.keys(errors).length > 0
  const go = (index: number) => {
    setVisited((seen) => new Set(seen).add(index))
    setStep(index)
  }
  const set = (key: keyof Draft) => (event: { target: { value: string } }) =>
    setDraft({ ...draft, [key]: event.target.value })

  if (created)
    return (
      <div className="grid min-h-[480px] place-content-center gap-3 p-6 text-center">
        <p>The wizard closed. The new project now shows in the project list.</p>
        <Button variant="secondary" onClick={() => setCreated(false)}>
          Open the wizard again
        </Button>
      </div>
    )

  return (
    <div className="@container flex min-h-[480px] flex-col bg-background">
      <header className="flex items-center gap-3 border-b px-6 py-3">
        <span className="text-sm text-muted-foreground">New project</span>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => {
            // Exit closes at once, with no confirmation, and throws the draft away.
            setDraft({ name: "", repository: "", description: "", members: "" })
            go(0)
          }}
        >
          <XIcon /> Exit
        </Button>
      </header>
      <div className="flex flex-1 flex-col @lg:flex-row">
        <ol className="flex gap-1 border-b p-4 @lg:w-72 @lg:flex-col @lg:border-r @lg:border-b-0">
          {STEPS.map((s, index) => (
            <li key={s.title} className="flex-1 @lg:flex-none">
              <button
                type="button"
                onClick={() => go(index)}
                aria-current={index === step ? "step" : undefined}
                className={cn(
                  "flex w-full gap-3 rounded-md p-2 text-left hover:bg-muted",
                  index === step && "bg-card shadow-soft"
                )}
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-content-center rounded-full border text-xs",
                    index === step && "border-primary bg-primary text-primary-foreground",
                    stepHasErrors(index) && "border-destructive bg-destructive/10 text-destructive"
                  )}
                >
                  {stepHasErrors(index) ? <AlertCircleIcon className="size-3.5" /> : index + 1}
                </span>
                <span className="hidden min-w-0 @lg:block">
                  <span className="block text-sm font-label">
                    {s.title} {s.optional && <span className="text-xs text-faint">Optional</span>}
                  </span>
                  <span className="block text-xs text-muted-foreground">{s.description}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <section className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <h2 className="text-lg font-title">{STEPS[step].title}</h2>
            <p className="text-sm text-muted-foreground">{STEPS[step].description}</p>
          </div>
          {step === 0 && (
            <FieldGroup className="max-w-md">
              <Field data-invalid={stepHasErrors(0) && !!errors.name}>
                <FieldLabel htmlFor="wizard-name">Name</FieldLabel>
                <Input id="wizard-name" value={draft.name} onChange={set("name")} />
                {stepHasErrors(0) && <FieldError>{errors.name}</FieldError>}
              </Field>
              <Field data-invalid={stepHasErrors(0) && !!errors.repository}>
                <FieldLabel htmlFor="wizard-repo">Repository</FieldLabel>
                <Input id="wizard-repo" placeholder="owner/name" value={draft.repository} onChange={set("repository")} />
                <FieldDescription>The GitHub owner and repository name.</FieldDescription>
                {stepHasErrors(0) && <FieldError>{errors.repository}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="wizard-description">Description</FieldLabel>
                <Textarea id="wizard-description" value={draft.description} onChange={set("description")} />
              </Field>
            </FieldGroup>
          )}
          {step === 1 &&
            (draft.repository === "" ? (
              <div className="grid max-w-md gap-3">
                <p className="text-sm text-muted-foreground">Finish step 1 first: the team comes from the repository.</p>
                <Skeleton className="h-9" />
                <Skeleton className="h-9" />
              </div>
            ) : (
              <Field className="max-w-md">
                <FieldLabel htmlFor="wizard-members">Members</FieldLabel>
                <Input id="wizard-members" value={draft.members} onChange={set("members")} />
                <FieldDescription>Email addresses, separated by commas.</FieldDescription>
              </Field>
            ))}
          {step === 2 && (
            <dl className="grid max-w-md grid-cols-[8rem_1fr] gap-y-2 text-sm">
              {Object.entries(draft).map(([key, value]) => (
                <div key={key} className="contents">
                  <dt className="text-muted-foreground capitalize">{key}</dt>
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
                <Button disabled={Object.keys(errors).length > 0} onClick={() => setCreated(true)}>
                  <CheckIcon /> Create
                </Button>
                {Object.keys(errors).length > 0 && (
                  <span className="text-sm text-muted-foreground">Fix step 1 before you create the project.</span>
                )}
              </>
            )}
          </footer>
        </section>
      </div>
    </div>
  )
}
