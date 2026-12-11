import { useQuery } from "@tanstack/react-query"
import { ArrowRightIcon } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"

import { BOXES, fetchHosts } from "./data"
import { Capacity } from "./hosts"
import { InfoButton, StatePill, ago, navigate, number, percent } from "./parts"

// A tile that links to the page behind it.
function Tile({ label, onOpen, children, help }: { label: string; onOpen: () => void; children: React.ReactNode; help?: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2 rounded-2xl bg-card p-5 shadow-soft">
      <div className="flex items-center gap-1">
        <button type="button" onClick={onOpen} className="group flex items-center gap-1 text-xs text-faint hover:text-foreground">
          {label}
          <ArrowRightIcon className="size-3 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </button>
        {help}
      </div>
      {children}
    </div>
  )
}

// The Dashboard layout: the few numbers that say how the fleet stands, each linking to
// the page behind it, then capacity per host and the latest events.
export function Overview({ onHelp }: { onHelp: () => void }) {
  const hosts = useQuery({ queryKey: ["hosts"], queryFn: fetchHosts })
  const running = BOXES.filter((b) => b.state === "Running" || b.state === "Starting").length
  const failed = BOXES.filter((b) => b.state === "Failed").length
  const used = hosts.data?.reduce((sum, h) => sum + h.used, 0) ?? 0
  const capacity = hosts.data?.filter((h) => h.state === "Online").reduce((sum, h) => sum + h.capacity, 0) ?? 0
  const trouble = hosts.data?.filter((h) => h.state !== "Online") ?? []
  const recent = [...BOXES].sort((a, b) => b.lastActivity - a.lastActivity).slice(0, 7)
  const go = (patch: Record<string, string | string[] | null>) => navigate(patch, true, true)
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @4xl:grid-cols-4">
        <Tile label="Boxes running" onOpen={() => go({ section: "boxes", state: ["Running", "Starting"] })}>
          <p className="text-3xl font-title tabular-nums">{number(running)}</p>
          <p className="text-xs text-muted-foreground">6 more than this time yesterday</p>
        </Tile>
        <Tile
          label="Capacity in use"
          onOpen={() => go({ section: "hosts" })}
          help={<InfoButton topic="capacity" onOpen={onHelp} />}
        >
          {hosts.isPending ? (
            <Skeleton className="h-9 w-24" />
          ) : (
            <p className="text-3xl font-title tabular-nums">{percent(capacity ? used / capacity : 0)}</p>
          )}
          <p className="text-xs text-muted-foreground">
            {number(used)} of {number(capacity)} slots on hosts that take new boxes
          </p>
        </Tile>
        <Tile label="Failed boxes" onOpen={() => go({ section: "boxes", state: "Failed" })}>
          <p className="text-3xl font-title text-destructive tabular-nums">{number(failed)}</p>
          <p className="text-xs text-muted-foreground">Each can restore its last snapshot</p>
        </Tile>
        <Tile label="Hosts that need a look" onOpen={() => go({ section: "hosts", host: trouble[0]?.id ?? null })}>
          <p className="text-3xl font-title tabular-nums">{hosts.isPending ? "…" : number(trouble.length)}</p>
          <div className="flex flex-wrap gap-1">
            {trouble.map((h) => (
              <StatePill key={h.id} state={h.state} />
            ))}
          </div>
        </Tile>
      </div>
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
        <Tile label="Capacity by host" onOpen={() => go({ section: "hosts" })}>
          <ul className="grid gap-3">
            {hosts.isPending
              ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-6" />)
              : hosts.data?.map((host) => (
                  <li key={host.id}>
                    <button
                      type="button"
                      className="grid w-full grid-cols-[8rem_1fr] items-center gap-3 text-left text-sm hover:text-link"
                      onClick={() => go({ section: "hosts", host: host.id })}
                    >
                      <span className="truncate">{host.id}</span>
                      <Capacity host={host} />
                    </button>
                  </li>
                ))}
          </ul>
        </Tile>
        <Tile label="Latest activity" onOpen={() => go({ section: "boxes" })}>
          <ul className="grid gap-1">
            {recent.map((box) => (
              <li key={box.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                  onClick={() => go({ section: "boxes", box: box.id })}
                >
                  <StatePill state={box.state} className="w-[5.5rem]" />
                  <span className="min-w-0 flex-1 truncate">{box.session}</span>
                  <span className="text-xs text-muted-foreground">{ago(box.lastActivity)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Tile>
      </div>
    </div>
  )
}
