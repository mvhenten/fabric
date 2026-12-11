import { Trash2Icon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

// One primary button per area; every other action is secondary. Red is only for
// one-way actions, which ask for the item's name first (rule 13). A control the user
// can't use stays visible, disabled, with its reason (rule 15).
export default function ButtonsSample() {
  const name = "Website relaunch"
  const [confirming, setConfirming] = useState(false)
  const [typed, setTyped] = useState("")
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
        <span className="text-sm text-muted-foreground">You can archive a project once every task is done.</span>
      </section>
      <section className="grid max-w-md gap-3">
        {!confirming ? (
          <Button variant="destructive" className="justify-self-start" onClick={() => setConfirming(true)}>
            <Trash2Icon /> Delete project
          </Button>
        ) : (
          <div className="grid gap-3 rounded-lg border border-destructive/40 p-4">
            <Field>
              <FieldLabel htmlFor="confirm-delete">Type the project name to delete it</FieldLabel>
              <FieldDescription>This removes {name} and its tasks for good.</FieldDescription>
              <Input id="confirm-delete" placeholder={name} value={typed} onChange={(event) => setTyped(event.target.value)} />
            </Field>
            <div className="flex gap-2">
              <Button variant="destructive" disabled={typed !== name}>
                Delete {name}
              </Button>
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
