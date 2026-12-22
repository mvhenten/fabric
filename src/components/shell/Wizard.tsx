import { AlertCircleIcon, CheckIcon, XIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "cn"

export type WizardStep = {
  title: string
  description: string
  optional?: boolean
  /** The step is marked on the step list while this is non-empty. */
  errors?: string[]
}

// A full-screen flow of numbered steps. Users move forward, back, or jump to any step.
// The last step's button finishes the flow; while finishBlockedReason is set it stays
// disabled and says why. Exit closes at once, without asking. The caller holds the
// draft and drops it in onExit. It fills its parent, which places it on the page.
export function Wizard({
  title,
  steps,
  activeStep,
  onStepChange,
  onExit,
  finish,
  finishBlockedReason,
  children,
}: {
  /** The page header of the flow, such as "New project". */
  title: string
  steps: WizardStep[]
  activeStep: number
  /** Users move forward, back, or jump to any step. */
  onStepChange: (index: number) => void
  /** Closes at once, without asking, and drops the draft. */
  onExit: () => void
  /** The last step's button, such as "Create". */
  finish: { label: string; onFinish: () => void; pending?: boolean }
  /** While set, the finish button stays disabled and shows this reason. */
  finishBlockedReason?: string
  /** The fields of the active step. */
  children: ReactNode
}) {
  const step = steps[activeStep]
  const last = activeStep === steps.length - 1
  return (
    <div className="@container flex min-h-0 flex-1 flex-col bg-background">
      <header className="flex items-center gap-3 px-6 py-3">
        <span className="text-sm text-muted-foreground">{title}</span>
        <span className="text-sm text-muted-foreground @lg:hidden">
          · Step {activeStep + 1} of {steps.length}
        </span>
        <Button variant="ghost" size="sm" className="ml-auto" onClick={onExit}>
          <XIcon /> Exit
        </Button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col @lg:flex-row">
        <ol className="flex gap-1 p-4 @lg:w-72 @lg:flex-col">
          {steps.map((s, index) => {
            const failed = (s.errors?.length ?? 0) > 0
            return (
              <li key={s.title} className="flex-1 @lg:flex-none">
                <button
                  type="button"
                  onClick={() => onStepChange(index)}
                  aria-current={index === activeStep ? "step" : undefined}
                  aria-label={`Step ${index + 1}: ${s.title}${failed ? ", has errors" : ""}`}
                  className={cn(
                    "flex w-full gap-3 rounded-md p-2 text-left hover:bg-muted",
                    index === activeStep && "bg-card shadow-soft"
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-content-center rounded-md border text-xs",
                      index === activeStep && "border-primary bg-primary text-primary-foreground",
                      failed && "border-destructive bg-destructive/10 text-destructive"
                    )}
                  >
                    {failed ? <AlertCircleIcon className="size-3.5" /> : index + 1}
                  </span>
                  <span className="hidden min-w-0 @lg:block">
                    <span className="block text-sm font-label">
                      {s.title} {s.optional && <span className="text-xs text-faint">Optional</span>}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <section className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
          <div>
            <h2 className="text-lg font-title">{step.title}</h2>
            <p className="text-sm text-muted-foreground">{step.description}</p>
          </div>
          {children}
          <footer className="mt-auto flex flex-wrap items-center gap-3">
            {activeStep > 0 && (
              <Button variant="secondary" onClick={() => onStepChange(activeStep - 1)}>
                Back
              </Button>
            )}
            {!last ? (
              <Button onClick={() => onStepChange(activeStep + 1)}>Next</Button>
            ) : (
              <>
                <Button disabled={!!finishBlockedReason || finish.pending} onClick={finish.onFinish}>
                  {finish.pending ? <Spinner /> : <CheckIcon />} {finish.label}
                </Button>
                {finishBlockedReason && <span className="text-sm text-muted-foreground">{finishBlockedReason}</span>}
              </>
            )}
          </footer>
        </section>
      </div>
    </div>
  )
}
