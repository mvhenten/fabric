import { Trash2Icon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { ConfirmAction } from "@/components/ui/confirm-action"

// One primary button per area; every other action is secondary. Red is only for
// one-way actions. Delete asks for the project name in place; this demo's server then
// refuses, so the refusal shows under the buttons.
export default function ButtonsSample() {
  const name = "Website relaunch"
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const remove = () => {
    setPending(true)
    setError(undefined)
    setTimeout(() => {
      setPending(false)
      setError(`${name} still has open tasks. Close them, then try again.`)
    }, 800)
  }
  return (
    <div className="grid gap-8 p-6">
      <section className="flex flex-wrap items-center gap-2">
        <Button>Publish</Button>
        <Button variant="secondary">Preview</Button>
        <Button variant="secondary">Duplicate</Button>
        <Button variant="ghost">Share</Button>
      </section>
      <section className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" disabled>
          Archive
        </Button>
        <span className="text-sm text-muted-foreground">Finish all tasks before archiving this project.</span>
      </section>
      <section className="grid max-w-md gap-3">
        <ConfirmAction
          label="Delete project"
          icon={<Trash2Icon />}
          description={`This removes ${name} and its tasks for good.`}
          confirmText={name}
          confirmLabel={`Delete ${name}`}
          destructive
          pending={pending}
          error={error}
          onConfirm={remove}
        />
      </section>
    </div>
  )
}
