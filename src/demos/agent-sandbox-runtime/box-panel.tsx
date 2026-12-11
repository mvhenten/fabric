import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CameraIcon, CircleAlertIcon, HistoryIcon, PauseIcon, PlayIcon, SearchIcon, SquareIcon, XIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "cn"

import { RightPanel } from "../right-hand-panel"
import {
  type Box,
  HOSTS,
  type LogLevel,
  type Snapshot,
  destroyBox,
  fetchBox,
  fetchSnapshots,
  logsFor,
  restoreSnapshot,
  setBoxState,
  takeSnapshot,
} from "./data"
import { Facts, Section, StatePill, ago, clock, dateTime, navigate, number, percent } from "./parts"

const TABS = ["overview", "snapshots", "logs"] as const
type Tab = (typeof TABS)[number]

// A selected box opens here, from the boxes table or a host's list (rule 21). The panel
// opens read-only; its sections don't fit a laptop screen, so they sit in tabs. The
// chosen tab goes into the link, so a shared link opens the same view.
export function BoxPanel({ id, tab, onClose }: { id: string; tab: string | null; onClose: () => void }) {
  const box = useQuery({ queryKey: ["box", id], queryFn: () => fetchBox(id) })
  const current: Tab = TABS.includes(tab as Tab) ? (tab as Tab) : "overview"
  const data = box.data
  return (
    <RightPanel
      title={data?.session ?? id}
      description={data ? `${data.id} · ${data.repo}` : undefined}
      width="two-thirds"
      onClose={onClose}
    >
      {box.isPending ? (
        <div className="grid gap-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-40" />
        </div>
      ) : !data ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>This box is gone.</EmptyTitle>
            <EmptyDescription>It was destroyed, or the link points to a box that never existed.</EmptyDescription>
          </EmptyHeader>
          <Button variant="secondary" onClick={onClose}>
            Back to the list
          </Button>
        </Empty>
      ) : (
        <Tabs value={current} onValueChange={(value) => navigate({ tab: value === "overview" ? null : String(value) })}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="snapshots">Snapshots</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="grid gap-5 pt-4">
            <Overview box={data} onDestroyed={onClose} />
          </TabsContent>
          <TabsContent value="snapshots" className="grid gap-4 pt-4">
            <Snapshots box={data} />
          </TabsContent>
          <TabsContent value="logs" className="grid gap-3 pt-4">
            <Logs box={data} />
          </TabsContent>
        </Tabs>
      )}
    </RightPanel>
  )
}

// Why a box can't take an action right now, or null when it can (rule 15).
function blocked(box: Box) {
  const host = HOSTS.find((h) => h.id === box.host)!
  if (host.state === "Unreachable") return `${host.id} is not answering, so this box can't take commands.`
  if (box.state === "Starting") return "The box is still starting."
  return null
}

function Overview({ box, onDestroyed }: { box: Box; onDestroyed: () => void }) {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries()
  const change = useMutation({ mutationFn: (state: Box["state"]) => setBoxState(box, state), onSettled: refresh })
  const restore = useMutation({
    mutationFn: async () => {
      const [latest] = (await fetchSnapshots(box)).filter((s) => s.state === "Ready")
      await restoreSnapshot(box, latest)
    },
    onSettled: refresh,
  })
  const reason = blocked(box)
  const used = box.memoryUsed / box.memoryGb
  return (
    <>
      {box.state === "Failed" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>This box failed {ago(box.lastActivity)}.</AlertTitle>
          <AlertDescription className="grid gap-2">
            <p>{box.failure}</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" disabled={restore.isPending || reason !== null} onClick={() => restore.mutate()}>
                <HistoryIcon /> {restore.isPending ? "Restoring…" : "Restore the last snapshot"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => navigate({ tab: "logs" })}>
                Read the logs
              </Button>
            </div>
            {reason && <p className="text-xs">{reason}</p>}
          </AlertDescription>
        </Alert>
      )}
      <Section title="Session" description="The agent session that runs in this box.">
        <Facts
          items={[
            ["State", <StatePill key="s" state={box.state} />],
            ["Task", box.session],
            ["Repository", box.repo],
            ["Persona", box.persona],
            ["Harness", `${box.harness}, ${box.model}`],
            ["Turns", number(box.turns)],
          ]}
        />
      </Section>
      <Section title="Resources" description="What the box was given, and what it uses now.">
        <Progress value={used * 100} className="max-w-md">
          <ProgressLabel className="font-body text-muted-foreground">Memory</ProgressLabel>
          <ProgressValue>{() => `${number(box.memoryUsed, 1)} of ${box.memoryGb} GB · ${percent(used)}`}</ProgressValue>
        </Progress>
        <Facts
          items={[
            ["CPUs", `${box.cpus} vCPU`],
            ["Disk", `${box.diskGb} GB`],
            [
              "Host",
              <button
                key="h"
                type="button"
                className="text-link hover:underline"
                onClick={() => navigate({ section: "hosts", host: box.host }, true, true)}
              >
                {box.host}
              </button>,
            ],
          ]}
        />
      </Section>
      <Section title="Timing" description="When the box started and last did something.">
        <Facts
          items={[
            ["Started", `${dateTime(box.started)} (${ago(box.started)})`],
            ["Last activity", `${dateTime(box.lastActivity)} (${ago(box.lastActivity)})`],
          ]}
        />
      </Section>
      <Section title="Control" description="Pausing keeps memory on the host; stopping frees the slot and keeps the disk.">
        <div className="flex flex-wrap gap-2">
          {box.state === "Paused" || box.state === "Stopped" ? (
            <Button variant="secondary" disabled={reason !== null || change.isPending} onClick={() => change.mutate("Running")}>
              <PlayIcon /> {box.state === "Paused" ? "Resume" : "Start"}
            </Button>
          ) : (
            <Button
              variant="secondary"
              disabled={reason !== null || change.isPending || box.state === "Failed"}
              onClick={() => change.mutate("Paused")}
            >
              <PauseIcon /> Pause
            </Button>
          )}
          <Button
            variant="secondary"
            disabled={reason !== null || change.isPending || box.state === "Stopped"}
            onClick={() => change.mutate("Stopped")}
          >
            <SquareIcon /> Stop
          </Button>
        </div>
        {reason && <p className="text-xs text-muted-foreground">{reason}</p>}
        {!reason && box.state === "Failed" && (
          <p className="text-xs text-muted-foreground">A failed box can't pause. Restore a snapshot, or stop it.</p>
        )}
      </Section>
      <Destroy box={box} onDestroyed={onDestroyed} />
    </>
  )
}

// Destroying is one-way, so the user types the box's name first (rule 13). It happens
// right here in the panel, with no modal.
function Destroy({ box, onDestroyed }: { box: Box; onDestroyed: () => void }) {
  const client = useQueryClient()
  const [typed, setTyped] = useState("")
  const destroy = useMutation({
    mutationFn: () => destroyBox(box),
    onSuccess: () => {
      client.invalidateQueries()
      onDestroyed()
    },
  })
  return (
    <Section title="Destroy" description="Deletes the box, its disk and all its snapshots. This can't be undone.">
      <Field className="max-w-sm">
        <FieldLabel htmlFor="destroy-name">Type {box.id} to confirm</FieldLabel>
        <Input id="destroy-name" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={box.id} autoComplete="off" />
        <FieldDescription>The button turns on once the name matches.</FieldDescription>
      </Field>
      <Button
        variant="destructive"
        className="w-fit"
        disabled={typed !== box.id || destroy.isPending}
        onClick={() => destroy.mutate()}
      >
        {destroy.isPending ? "Destroying…" : "Destroy box"}
      </Button>
    </Section>
  )
}

function Snapshots({ box }: { box: Box }) {
  const client = useQueryClient()
  const snapshots = useQuery({ queryKey: ["snapshots", box.id], queryFn: () => fetchSnapshots(box) })
  const refresh = () => client.invalidateQueries()
  const take = useMutation({ mutationFn: () => takeSnapshot(box), onSettled: refresh })
  const restore = useMutation({ mutationFn: (s: Snapshot) => restoreSnapshot(box, s), onSettled: refresh })
  const reason = blocked(box) ?? (box.state === "Stopped" ? "A stopped box has nothing new to snapshot." : null)
  const list = snapshots.data ?? []
  return (
    <>
      <div className="flex flex-wrap items-start gap-3">
        <p className="min-w-0 flex-1 text-sm text-muted-foreground">
          A snapshot keeps the box's disk and memory. Restoring one first snapshots the box as it is, so nothing is lost.
        </p>
        <Button
          disabled={reason !== null || take.isPending}
          onClick={() => {
            take.mutate()
            // The placeholder row shows at once; the snapshot finishes in the background.
            setTimeout(refresh, 0)
          }}
        >
          <CameraIcon /> Take snapshot
        </Button>
      </div>
      {reason && <p className="text-xs text-muted-foreground">{reason}</p>}
      {snapshots.isPending ? (
        Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-12" />)
      ) : list.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No snapshots yet</EmptyTitle>
            <EmptyDescription>The box takes one at the end of every turn. You can take one now, too.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-1">
          {list.map((s, i) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-muted/50 px-3 py-2 text-sm">
              {s.state === "Taking" ? (
                <>
                  <Skeleton className="h-4 w-28" />
                  <span className="text-muted-foreground">Taking a snapshot…</span>
                </>
              ) : (
                <>
                  <span className="font-mono text-xs">{s.id}</span>
                  <span className="text-muted-foreground" title={dateTime(s.created)}>
                    {ago(s.created)}
                  </span>
                  <span>Turn {s.turn}</span>
                  <span className="text-muted-foreground">{s.reason}</span>
                  <span className="text-muted-foreground tabular-nums">{number(s.sizeGb, 1)} GB</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="ml-auto"
                    disabled={blocked(box) !== null || restore.isPending || i === 0}
                    title={i === 0 ? "This is the newest snapshot." : undefined}
                    onClick={() => {
                      restore.mutate(s)
                      setTimeout(refresh, 0)
                    }}
                  >
                    <HistoryIcon /> Restore
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

const LEVEL_TONE: Record<LogLevel, string> = {
  info: "text-muted-foreground",
  warn: "text-warning",
  error: "text-destructive",
}

function Logs({ box }: { box: Box }) {
  const lines = useMemo(() => logsFor(box), [box])
  const [level, setLevel] = useState<"all" | "warn" | "error">("all")
  const [search, setSearch] = useState("")
  const counts = { all: lines.length, warn: lines.filter((l) => l.level !== "info").length, error: lines.filter((l) => l.level === "error").length }
  const shown = lines.filter(
    (l) =>
      (level === "all" || (level === "warn" ? l.level !== "info" : l.level === "error")) &&
      (search === "" || `${l.source} ${l.text}`.toLowerCase().includes(search.toLowerCase()))
  )
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Tabs value={level} onValueChange={(value) => setLevel(value as typeof level)}>
          <TabsList>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="warn">Warnings ({counts.warn})</TabsTrigger>
            <TabsTrigger value="error">Errors ({counts.error})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-full max-w-60">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search the logs" placeholder="Search the logs" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      {shown.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No lines match</EmptyTitle>
            <EmptyDescription>Nothing in this box's log matches the level and search.</EmptyDescription>
          </EmptyHeader>
          <Button
            variant="secondary"
            onClick={() => {
              setLevel("all")
              setSearch("")
            }}
          >
            <XIcon /> Show every line
          </Button>
        </Empty>
      ) : (
        <ol aria-label="Log lines" className="max-h-[60vh] overflow-auto rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed">
          {shown.map((line, i) => (
            <li key={i} className={cn("grid grid-cols-[5.5rem_4.5rem_1fr] gap-2", line.level === "error" && "font-medium")}>
              <time className="text-faint tabular-nums" dateTime={new Date(line.at).toISOString()}>
                {clock(line.at)}
              </time>
              <span className={LEVEL_TONE[line.level]}>{line.source}</span>
              <span className={cn("break-words", line.level !== "info" && LEVEL_TONE[line.level])}>{line.text}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
