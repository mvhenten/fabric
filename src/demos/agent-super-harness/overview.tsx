import { ArrowRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

import { progress } from "./crews"
import { ago, money } from "./data"
import { PageHeader, StateLabel, useHarness } from "./parts"

// The Overview: the few numbers that say how the agents are doing, and the latest
// activity. Every tile links to the page behind it.
export function OverviewSection() {
  const { sessions, crews, go } = useHarness()
  const count = (state: string) => sessions.filter((s) => s.state === state).length
  const tiles = [
    { label: "Running now", value: count("Running"), state: "Running" },
    { label: "Need you", value: count("Needs you"), state: "Needs you" },
    { label: "Failed", value: count("Failed"), state: "Failed" },
  ]
  const spend = sessions.reduce((sum, s) => sum + s.cost, 0)
  const recent = sessions
    .flatMap((s) => s.lines.filter((l) => l.from !== "tool").map((line) => ({ session: s, line })))
    .sort((a, b) => a.line.ago - b.line.ago)
    .slice(0, 6)
  return (
    <div className="grid h-full content-start gap-3 overflow-y-auto px-4 pt-2 pb-24 @md:gap-6 @md:px-10 @md:pt-8 @md:pb-8">
      <PageHeader trail={[]} title="Overview" />
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @4xl:grid-cols-4">
        {tiles.map((tile) => (
          <button
            key={tile.label}
            type="button"
            onClick={() => go("sessions", { state: tile.state, session: null })}
            className="grid gap-1 rounded-2xl bg-card p-5 text-left shadow-soft hover:shadow-lift"
          >
            <span className="text-xs text-faint">{tile.label}</span>
            <span className="flex items-center gap-3 text-3xl font-title">
              {tile.value} <StateLabel state={tile.state} />
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => go("turns", { sort: "cost.desc" })}
          className="grid gap-1 rounded-2xl bg-card p-5 text-left shadow-soft hover:shadow-lift"
        >
          <span className="text-xs text-faint">Spend across sessions</span>
          <span className="text-3xl font-title">{money.format(spend)}</span>
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Latest activity</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {recent.map(({ session, line }) => (
              <button
                key={line.id}
                type="button"
                className="grid gap-0.5 text-left text-sm"
                onClick={() => go("sessions", { session: session.id, state: null, q: null })}
              >
                <span className="flex gap-2 text-xs text-faint">
                  <span className="truncate">{session.title}</span>
                  <span className="ml-auto shrink-0">{ago(line.ago)}</span>
                </span>
                <span className="line-clamp-2">{line.text}</span>
              </button>
            ))}
            <Button variant="link" size="sm" className="justify-self-start px-0" onClick={() => go("sessions")}>
              All sessions <ArrowRightIcon />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Crews</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {crews.map((crew) => {
              const { done, total } = progress(crew)
              return (
                <button key={crew.id} type="button" className="grid gap-1.5 text-left text-sm" onClick={() => go("crews", { crew: crew.id })}>
                  <span className="flex items-center gap-2">
                    <span className="flex-1 truncate">{crew.name}</span>
                    <StateLabel state={crew.state} />
                  </span>
                  <Progress value={(done / total) * 100} aria-label={`${done} of ${total} tasks done`} />
                  <span className="text-xs text-muted-foreground">
                    {done} of {total} done · {crew.tasks.Blocked.length} blocked
                  </span>
                </button>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
