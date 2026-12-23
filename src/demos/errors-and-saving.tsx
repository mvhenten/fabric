import { RotateCwIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Alert, AlertAction, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "cn"

type SaveState = "idle" | "saving" | "failed"

// Pretend server: refuses any name with "fail" in it, so the sample can show a failed save.
const saveName = (value: string) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (value.includes("fail") ? reject() : resolve()), 600))

// No toasts and no "Saved" messages. A page-wide error is a banner at the top; a local
// error shows on its field, with a retry. While a field saves it looks briefly unsaved.
export default function ErrorsAndSavingSample() {
  const [banner, setBanner] = useState(true)
  const [value, setValue] = useState("Website relaunch")
  const [state, setState] = useState<SaveState>("idle")
  const save = (next: string) => {
    setState("saving")
    saveName(next).then(
      () => setState("idle"),
      () => setState("failed")
    )
  }
  return (
    <div className="grid gap-6 p-6">
      {banner && (
        <Alert variant="destructive" className="min-h-13 items-center has-data-[slot=alert-action]:pr-40 desktop:min-h-0">
          <AlertTitle>We can't reach the server.</AlertTitle>
          <AlertAction className="top-1 right-1 flex gap-1 desktop:top-2 desktop:right-2">
            <Button size="sm" variant="secondary" className="h-11 desktop:h-7">
              <RotateCwIcon /> Try again
            </Button>
            <Button size="icon-sm" variant="ghost" className="size-11 desktop:size-7" aria-label="Dismiss" onClick={() => setBanner(false)}>
              <XIcon />
            </Button>
          </AlertAction>
        </Alert>
      )}
      <Field className="max-w-sm" data-invalid={state === "failed"}>
        <FieldLabel htmlFor="project-name">Project name</FieldLabel>
        <Input
          id="project-name"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onBlur={() => save(value)}
          className={cn("transition-colors", state === "saving" && "border-dashed bg-muted")}
        />
        {state === "failed" && (
          <FieldError className="flex items-center gap-2">
            We couldn't save the name.
            <Button size="xs" variant="secondary" className="h-11 desktop:h-6" onClick={() => save(value)}>
              Try again
            </Button>
          </FieldError>
        )}
      </Field>
      <p className="text-sm text-muted-foreground">
        Changes save when you leave the field.
      </p>
    </div>
  )
}
