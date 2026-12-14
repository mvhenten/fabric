"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { copyText } from "@/lib/clipboard"
import { cn } from "cn"

// How long the in-place confirmation shows before the button returns to normal.
const CONFIRM_MS = 2000

type CopyState = "idle" | "copied" | "failed"

// A button that copies a value to the clipboard and confirms it in place, for a
// short moment, with a check. No toast, no banner: the confirmation is the
// button itself. The accessible name stays "Copy <label>"; the confirmation is
// announced through a polite live region. When the clipboard is unavailable,
// the button says so and the value stays there to select and copy by hand.
export function CopyButton({
  value,
  label,
  withLabel = false,
  className,
}: {
  value: string
  label: string
  withLabel?: boolean
  className?: string
}) {
  const [state, setState] = useState<CopyState>("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const ok = await copyText(value)
    setState(ok ? "copied" : "failed")
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("idle"), CONFIRM_MS)
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <TooltipProvider delay={300}>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size={withLabel ? "sm" : "icon-sm"}
                aria-label={`Copy ${label}`}
                onClick={copy}
              />
            }
          >
            {state === "copied" ? <CheckIcon className="text-success" /> : <CopyIcon />}
            {withLabel && <span>{state === "copied" ? "Copied" : "Copy"}</span>}
          </TooltipTrigger>
          <TooltipContent>{state === "copied" ? "Copied" : `Copy ${label}`}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <span aria-live="polite" className="sr-only">
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : ""}
      </span>
      {state === "failed" && (
        <span className="text-xs text-destructive">Clipboard unavailable — select the value to copy it yourself.</span>
      )}
    </span>
  )
}

export type CopyValueItem = { name: string; value: string }

// A list of name and value pairs, such as tokens, commands and IDs, where each
// value has its own copy button. Long values wrap. On a phone the name sits
// above the value, and the copy button stays on the value's line.
export function CopyValues({ items, className }: { items: CopyValueItem[]; className?: string }) {
  return (
    <dl className={cn("grid gap-2", className)}>
      {items.map((item) => (
        <div key={item.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-card px-4 py-3 shadow-soft">
          <dt className="w-40 shrink-0 text-sm text-muted-foreground max-sm:w-full">{item.name}</dt>
          <dd className="flex min-w-0 flex-1 items-center gap-1">
            <code className="min-w-0 flex-1 break-all font-mono text-sm">{item.value}</code>
            <CopyButton value={item.value} label={item.name} className="shrink-0" />
          </dd>
        </div>
      ))}
    </dl>
  )
}
