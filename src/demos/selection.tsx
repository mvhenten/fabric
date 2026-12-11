import { Trash2Icon, XIcon } from "lucide-react"
import { type MouseEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { cn } from "cn"

const ITEMS = ["Atlas", "Beacon", "Comet", "Delta", "Echo", "Falcon", "Gemini", "Helix"]

// Cards with checkboxes. Shift-click selects a range, Command-click adds or removes one.
// While items are selected, the bulk action bar replaces the search and filter bar.
export default function SelectionSample() {
  const [items, setItems] = useState(ITEMS)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [anchor, setAnchor] = useState<number | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [typed, setTyped] = useState("")
  const click = (index: number, event: MouseEvent) => {
    const name = items[index]
    const next = new Set(selected)
    if (event.shiftKey && anchor !== null) {
      items.slice(Math.min(anchor, index), Math.max(anchor, index) + 1).forEach((i) => next.add(i))
    } else if (event.metaKey || event.ctrlKey || selected.size > 0) {
      next.has(name) ? next.delete(name) : next.add(name)
    } else {
      next.add(name)
    }
    setAnchor(index)
    setSelected(next)
  }
  const confirmWord = `delete ${selected.size}`
  return (
    <div className="grid gap-4 p-6">
      {selected.size === 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Search workspaces" placeholder="Search workspaces" className="max-w-xs" />
          <Button variant="secondary" onClick={() => setSelected(new Set(items))}>
            Select all
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-card p-2 shadow-soft">
          <span className="px-2 text-sm">{selected.size} selected</span>
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set(items))}>
            Select all
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
            <XIcon /> Select none
          </Button>
          {!confirming ? (
            <Button variant="destructive" size="sm" className="ml-auto" onClick={() => setConfirming(true)}>
              <Trash2Icon /> Delete
            </Button>
          ) : (
            <span className="ml-auto flex items-center gap-2">
              <Input
                aria-label={`Type "${confirmWord}" to confirm`}
                placeholder={confirmWord}
                className="h-8 w-36"
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
              />
              <Button
                variant="destructive"
                size="sm"
                disabled={typed !== confirmWord}
                onClick={() => {
                  setItems(items.filter((i) => !selected.has(i)))
                  setSelected(new Set())
                  setConfirming(false)
                  setTyped("")
                }}
              >
                Delete {selected.size}
              </Button>
            </span>
          )}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 @container sm:grid-cols-4">
        {items.map((name, index) => (
          <div
            key={name}
            role="button"
            tabIndex={0}
            onClick={(event) => click(index, event)}
            className={cn(
              "flex items-start gap-3 rounded-lg bg-card p-4 shadow-soft select-none",
              selected.has(name) && "ring-2 ring-ring"
            )}
          >
            <Checkbox checked={selected.has(name)} aria-label={`Select ${name}`} />
            <div>
              <p className="text-sm">{name}</p>
              <p className="text-xs text-muted-foreground">12 members</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
