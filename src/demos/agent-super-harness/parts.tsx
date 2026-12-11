import { ArrowLeftIcon, CircleIcon, CircleAlertIcon, CircleDotIcon, CirclePauseIcon, CircleStopIcon, MessageCircleQuestionIcon, CircleCheckIcon } from "lucide-react"
import { type ReactNode, createContext, useContext } from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "cn"

import type { Crew, Session, Turn } from "./data"

export type Section = "overview" | "sessions" | "crews" | "turns"

// Only one right-hand panel is open at a time, so the app keeps a single one.
export type Panel =
  | { kind: "session"; id: string }
  | { kind: "crew"; id: string }
  | { kind: "task"; crew: string; task: string }
  | { kind: "turn"; turn: Turn }
  | { kind: "notifications" }

type Harness = {
  sessions: Session[]
  setSessions: (update: (all: Session[]) => Session[]) => void
  crews: Crew[]
  setCrews: (update: (all: Crew[]) => Crew[]) => void
  // What the link holds (rule 8): the section, the selected item, search, filters, sort and page.
  link: URLSearchParams
  setLink: (patch: Record<string, string | null>) => void
  go: (section: Section, patch?: Record<string, string | null>) => void
  panel: Panel | null
  openPanel: (panel: Panel | null) => void
}

export const HarnessContext = createContext<Harness | null>(null)

export function useHarness() {
  const harness = useContext(HarnessContext)
  if (harness === null) throw new Error("useHarness needs the HarnessContext")
  return harness
}

const STATES: Record<string, { color: string; icon: typeof CircleDotIcon }> = {
  Running: { color: "var(--fabric-live)", icon: CircleDotIcon },
  Open: { color: "var(--fabric-accent)", icon: CircleIcon },
  "Needs you": { color: "var(--fabric-warn)", icon: MessageCircleQuestionIcon },
  Blocked: { color: "var(--fabric-warn)", icon: MessageCircleQuestionIcon },
  Failed: { color: "var(--fabric-bad)", icon: CircleAlertIcon },
  Idle: { color: "var(--fabric-faint)", icon: CirclePauseIcon },
  Paused: { color: "var(--fabric-faint)", icon: CirclePauseIcon },
  Stopped: { color: "var(--fabric-faint)", icon: CircleStopIcon },
  Succeeded: { color: "var(--fabric-good)", icon: CircleCheckIcon },
  Done: { color: "var(--fabric-good)", icon: CircleCheckIcon },
  Cancelled: { color: "var(--fabric-faint)", icon: CircleStopIcon },
}

// A state as a pastel label with its icon, so it never depends on colour alone.
export function StateLabel({ state, className }: { state: string; className?: string }) {
  const { color, icon: Icon } = STATES[state]
  return (
    <span
      className={cn("tint inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs", className)}
      style={{ "--c": color } as React.CSSProperties}
    >
      <Icon className={cn("size-3.5", state === "Running" && "motion-safe:animate-pulse")} aria-hidden="true" />
      {state}
    </span>
  )
}

// The compact page header: a breadcrumb trail and a small title.
export function PageHeader({ trail, title, children }: { trail: Array<[string, Section]>; title: string; children?: ReactNode }) {
  const { go } = useHarness()
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-0 grow basis-64">
        <Breadcrumb>
          <BreadcrumbList className="flex-nowrap">
            {trail.map(([label, section]) => (
              <span key={label} className="contents">
                <BreadcrumbItem>
                  <BreadcrumbLink render={<button type="button" onClick={() => go(section, { session: null, crew: null })} />}>
                    {label}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </span>
            ))}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="mt-1 truncate text-xl font-title">{title}</h1>
      </div>
      {children}
    </div>
  )
}

// The list and the selected item side by side (Three-column layout). On a narrow
// screen the list shows alone, and the item opens as its own page with a way back.
export function ThreeColumn({
  list,
  item,
  selected,
  back,
  onBack,
}: {
  list: ReactNode
  item: ReactNode
  selected: boolean
  back: string
  onBack: () => void
}) {
  return (
    <div className="flex h-full min-h-0">
      <section
        className={cn(
          "min-h-0 w-full flex-col gap-3 overflow-y-auto px-4 pt-5 pb-24 @3xl:flex @3xl:w-80 @3xl:shrink-0 @3xl:border-r @3xl:pb-6 @md:px-6",
          selected ? "hidden" : "flex"
        )}
      >
        {list}
      </section>
      <section className={cn("min-h-0 min-w-0 flex-1 flex-col @3xl:flex", selected ? "flex" : "hidden")}>
        <div className="px-4 pt-3 @3xl:hidden">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeftIcon /> {back}
          </Button>
        </div>
        {item}
      </section>
    </div>
  )
}

// One row in a three-column list: a few fields at most, and the selected row marked.
export function ListRow({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <li>
      <button
        type="button"
        aria-current={selected ? "true" : undefined}
        onClick={onClick}
        className="grid w-full grid-cols-[minmax(0,1fr)] gap-1 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-card/70 aria-[current=true]:bg-card aria-[current=true]:shadow-soft"
      >
        {children}
      </button>
    </li>
  )
}

// Read-only facts in a panel section.
export function Facts({ facts }: { facts: Record<string, ReactNode> }) {
  return (
    <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1 text-sm">
      {Object.entries(facts).map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

// A panel section without an edit button, for data the user cannot change.
export function ReadSection({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <Separator />
      <div>
        <h3 className="font-label">{title}</h3>
        <p className="text-xs text-faint">{description}</p>
      </div>
      {children}
    </section>
  )
}
