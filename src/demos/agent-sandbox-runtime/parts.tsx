import { InfoIcon } from "lucide-react"
import { useMemo, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "cn"

import { type BoxState, type HostState, NOW } from "./data"

// The link holds the section, view, search, filters, sort, page and selected item (rule 8).
// Panels such as notifications and help stay out of it.
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener("popstate", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("popstate", listener)
  }
}

export function useUrl() {
  const search = useSyncExternalStore(subscribe, () => window.location.search)
  return useMemo(() => new URLSearchParams(search), [search])
}

// Change some keys of the link. Moving to another section or item adds a history entry;
// typing a search or ticking a filter replaces the current one. A fresh link drops
// every key the patch doesn't name, for a move to another section.
export function navigate(patch: Record<string, string | string[] | null>, push = false, fresh = false) {
  const params = new URLSearchParams(fresh ? "" : window.location.search)
  for (const [key, value] of Object.entries(patch)) {
    params.delete(key)
    for (const item of Array.isArray(value) ? value : [value]) if (item) params.append(key, item)
  }
  const query = params.toString()
  window.history[push ? "pushState" : "replaceState"](null, "", `${window.location.pathname}${query ? `?${query}` : ""}`)
  for (const listener of listeners) listener()
}

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto", style: "short" })
export function ago(at: number) {
  const seconds = Math.round((at - NOW) / 1000)
  if (seconds > -45) return relative.format(Math.min(seconds, 0), "second")
  if (seconds > -3600) return relative.format(Math.round(seconds / 60), "minute")
  if (seconds > -86400) return relative.format(Math.round(seconds / 3600), "hour")
  return relative.format(Math.round(seconds / 86400), "day")
}
export const dateTime = (at: number) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(at)
export const clock = (at: number) =>
  new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(at)
export const number = (value: number, digits = 0) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(value)
export const percent = (value: number) => new Intl.NumberFormat(undefined, { style: "percent" }).format(value)

const TONE: Record<BoxState | HostState, string> = {
  Running: "[--c:var(--fabric-good)]",
  Online: "[--c:var(--fabric-good)]",
  Starting: "[--c:var(--fabric-chart-1)]",
  Idle: "[--c:var(--fabric-chart-8)]",
  Paused: "[--c:var(--fabric-warn)]",
  Draining: "[--c:var(--fabric-warn)]",
  Stopped: "[--c:var(--fabric-faint)]",
  Failed: "[--c:var(--fabric-bad)]",
  Unreachable: "[--c:var(--fabric-bad)]",
}

// A state as a pastel pill, the way Labels, badges and icons shows it.
export function StatePill({ state, className }: { state: BoxState | HostState; className?: string }) {
  return (
    <span className={cn("tint inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs whitespace-nowrap", TONE[state], className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {state}
    </span>
  )
}

// The (i) button of the inline documentation rule: help opens in the right-hand panel.
export function InfoButton({ topic, onOpen }: { topic: string; onOpen: () => void }) {
  return (
    <Button variant="ghost" size="icon-xs" aria-label={`About ${topic}`} onClick={onOpen}>
      <InfoIcon />
    </Button>
  )
}

// One labelled value in a section of the item column or the right-hand panel.
export function Facts({ items }: { items: Array<[string, React.ReactNode]> }) {
  return (
    <dl className="grid grid-cols-[9rem_1fr] gap-x-4 gap-y-1.5 text-sm">
      {items.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

// A titled group of data with a one-line description, divided by a thin separator.
export function Section({
  title,
  description,
  action,
  children,
}: {
  title: string
  description: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-3 border-t pt-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-label">{title}</h3>
          <p className="text-xs text-faint">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
