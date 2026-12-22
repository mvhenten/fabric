import { useState } from "react"

import { Wizard } from "@/components/shell/Wizard"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

type Draft = { name: string; repository: string; description: string; members: string }

const STEPS = [
  { title: "Project", description: "Name the project and point it at its code." },
  { title: "Team", description: "Invite the people who work on it.", optional: true },
  { title: "Review", description: "Check every choice, then create the project." },
]

const errorsOf = (draft: Draft): Partial<Record<keyof Draft, string>> => ({
  ...(draft.name.trim() === "" && { name: "Enter a name, for example Website relaunch." }),
  ...(!/^[\w.-]+\/[\w.-]+$/.test(draft.repository) && {
    repository: "Enter an owner and a name, for example acme/website.",
  }),
})

// A full-screen flow of numbered steps. Users move freely between steps; the last step
// sums up every choice and holds Create, disabled with its reason until all is valid.
// The Wizard lays out the flow; this demo holds the draft and its validation.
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
        <p>End of the wizard demo.</p>
        <Button variant="secondary" onClick={() => setCreated(false)}>
          Create another project
        </Button>
      </div>
    )

  return (
    <div className="flex min-h-[480px] flex-col">
      <Wizard
        title="New project"
        steps={STEPS.map((s, index) => ({ ...s, errors: stepHasErrors(index) ? Object.values(errors) : [] }))}
        activeStep={step}
        onStepChange={go}
        onExit={() => {
          // Exit closes at once, with no confirmation, and throws the draft away.
          setDraft({ name: "", repository: "", description: "", members: "" })
          setVisited(new Set([0]))
          setStep(0)
        }}
        finish={{ label: "Create", onFinish: () => setCreated(true) }}
        finishBlockedReason={Object.keys(errors).length > 0 ? "Fix step 1 before you create the project." : undefined}
      >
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
              <FieldDescription>Use <code>owner/repository</code>, for example <code>acme/website</code>.</FieldDescription>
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
      </Wizard>
    </div>
  )
}
