import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowLeftIcon, CircleAlertIcon, RotateCwIcon, ServerIcon, TableIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "cn"

import { BOXES, BOX_STATES, type Host, fetchHosts, pingHost } from "./data"
import { Facts, InfoButton, Section, StatePill, ago, clock, dateTime, navigate, number, percent } from "./parts"

type HostRow = Host & { used: number }

// A host's slots in use, as a bar with its numbers.
export function Capacity({ host, label }: { host: HostRow; label?: string }) {
  const share = host.used / host.capacity
  return (
    <Progress value={share * 100}>
      {label && <ProgressLabel className="font-body text-muted-foreground">{label}</ProgressLabel>}
      <ProgressValue className={cn(!label && "ml-0 text-xs")}>
        {() => `${host.used} of ${host.capacity} boxes · ${percent(share)}`}
      </ProgressValue>
    </Progress>
  )
}

// The Three-column layout: the sidebar, the list of hosts, and the selected host side by
// side. Users go through hosts one by one. On a phone the list shows alone, and the host
// opens as its own page.
export function Hosts({ params, onHelp }: { params: URLSearchParams; onHelp: () => void }) {
  const hosts = useQuery({ queryKey: ["hosts"], queryFn: fetchHosts })
  const selectedId = params.get("host")
  const selected = hosts.data?.find((h) => h.id === selectedId)
  return (
    <div className="grid min-h-0 gap-6 @3xl:grid-cols-[20rem_1fr]">
      <nav aria-label="Hosts" className={cn("grid content-start gap-1", selectedId && "hidden @3xl:grid")}>
        <p className="mb-1 flex items-center gap-1 text-xs tracking-label text-faint uppercase">
          Capacity <InfoButton topic="capacity" onOpen={onHelp} />
        </p>
        {hosts.isPending
          ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[4.5rem]" />)
          : hosts.data?.map((host) => (
              <button
                key={host.id}
                type="button"
                aria-current={host.id === selectedId ? "true" : undefined}
                onClick={() => navigate({ host: host.id }, true)}
                className="grid gap-2 rounded-md px-3 py-2.5 text-left hover:bg-card/70 aria-[current=true]:bg-card aria-[current=true]:shadow-soft"
              >
                <span className="flex items-center gap-2">
                  <span className="font-label">{host.id}</span>
                  <span className="text-xs text-muted-foreground">{host.region}</span>
                  {host.state !== "Online" && <StatePill state={host.state} className="ml-auto" />}
                </span>
                <Capacity host={host} />
              </button>
            ))}
      </nav>
      <div className={cn("min-w-0", !selectedId && "hidden @3xl:block")}>
        {selected ? (
          <HostDetail host={selected} selectedBox={params.get("box")} />
        ) : selectedId && !hosts.isPending ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>There is no host named {selectedId}.</EmptyTitle>
              <EmptyDescription>It may have been removed from the fleet.</EmptyDescription>
            </EmptyHeader>
            <Button variant="secondary" onClick={() => navigate({ host: null })}>
              Show all hosts
            </Button>
          </Empty>
        ) : (
          <Empty className="h-full border bg-card/50">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ServerIcon />
              </EmptyMedia>
              <EmptyTitle>Pick a host</EmptyTitle>
              <EmptyDescription>Its capacity, its machine and the boxes it runs show here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </div>
  )
}

function HostDetail({ host, selectedBox }: { host: HostRow; selectedBox: string | null }) {
  const ping = useMutation({ mutationFn: () => pingHost(host) })
  const boxes = BOXES.filter((b) => b.host === host.id).sort(
    (a, b) => BOX_STATES.indexOf(a.state) - BOX_STATES.indexOf(b.state) || b.lastActivity - a.lastActivity
  )
  const cpus = boxes.filter((b) => b.state !== "Stopped").reduce((sum, b) => sum + b.cpus, 0)
  const memory = boxes.filter((b) => b.state !== "Stopped").reduce((sum, b) => sum + b.memoryGb, 0)
  return (
    <article aria-label={host.id} className="grid gap-5 rounded-lg bg-card p-5 shadow-soft @3xl:p-6">
      <header className="grid gap-1">
        <Button variant="ghost" size="sm" className="w-fit @3xl:hidden" onClick={() => navigate({ host: null }, true)}>
          <ArrowLeftIcon /> Hosts
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-title">{host.id}</h2>
          <StatePill state={host.state} />
        </div>
        <p className="text-sm text-muted-foreground">
          {host.region} · {host.provider} · last heard from {ago(host.lastSeen)}
        </p>
      </header>
      {host.state === "Unreachable" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>We can't reach {host.id}.</AlertTitle>
          <AlertDescription className="grid gap-2">
            <p>
              It stopped answering at {clock(host.lastSeen)}. Its {boxes.length} boxes can't take commands until it is back.
              {ping.isError && ` We tried again at ${clock(Date.now())}: ${ping.error.message}`}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" disabled={ping.isPending} onClick={() => ping.mutate()}>
                <RotateCwIcon /> {ping.isPending ? "Trying…" : "Try again"}
              </Button>
              <Button size="sm" variant="ghost" render={<a href="https://status.hetzner.com/" target="_blank" rel="noreferrer" />}>
                Check the provider's status page
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}
      {host.state === "Draining" && (
        <Alert>
          <AlertTitle>{host.id} is draining.</AlertTitle>
          <AlertDescription>
            No new boxes start here. The {host.used} boxes on it keep running until their sessions end, then the host goes in for its
            kernel update.
          </AlertDescription>
        </Alert>
      )}
      <Section title="Capacity" description="How much of the host its boxes hold.">
        <div className="grid max-w-lg gap-4">
          <Capacity host={host} label="Box slots" />
          {/* Boxes may get up to two vCPUs per core, since agents mostly wait on the model. */}
          <Progress value={(cpus / (host.cpus * 2)) * 100}>
            <ProgressLabel className="font-body text-muted-foreground">vCPUs given out</ProgressLabel>
            <ProgressValue>{() => `${cpus} of ${host.cpus * 2} · ${percent(cpus / (host.cpus * 2))}`}</ProgressValue>
          </Progress>
          <Progress value={(memory / host.memoryGb) * 100}>
            <ProgressLabel className="font-body text-muted-foreground">Memory given out</ProgressLabel>
            <ProgressValue>{() => `${number(memory)} of ${host.memoryGb} GB · ${percent(memory / host.memoryGb)}`}</ProgressValue>
          </Progress>
        </div>
      </Section>
      <Section title="Machine" description="The hardware and the software that runs the boxes.">
        <Facts
          items={[
            ["Machine", host.provider],
            ["CPUs", `${host.cpus} cores, up to ${host.cpus * 2} vCPUs for boxes`],
            ["Memory", `${host.memoryGb} GB`],
            ["Disk", `${number(host.diskTb, 1)} TB NVMe`],
            ["Kernel", host.kernel],
            ["Runs boxes with", host.vmm],
            ["Last heard from", dateTime(host.lastSeen)],
          ]}
        />
      </Section>
      <Section
        title="Boxes"
        description="Every box on this host. Pick one to see its snapshots and logs."
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate({ section: "boxes", on: host.id }, true, true)}>
            <TableIcon /> Open in the table
          </Button>
        }
      >
        {boxes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No boxes run here right now.</p>
        ) : (
          <ul className="grid gap-1">
            {boxes.map((box) => (
              <li key={box.id}>
                <button
                  type="button"
                  onClick={() => navigate({ box: box.id, tab: null }, true)}
                  className={cn(
                    "flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-md px-3 py-2 text-left text-sm hover:bg-muted",
                    box.id === selectedBox && "bg-muted"
                  )}
                >
                  <StatePill state={box.state} className="w-[5.5rem]" />
                  <span className="min-w-0 flex-1 truncate">{box.session}</span>
                  <span className="hidden text-muted-foreground @2xl:inline">{box.repo}</span>
                  <span className="w-20 text-right text-muted-foreground">{ago(box.lastActivity)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </article>
  )
}
