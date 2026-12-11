import { ArrowRightLeftIcon, BotIcon, PanelRightOpenIcon, RotateCwIcon, SearchIcon, SendIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Message, MessageContent, MessageHeader } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

import { PanelSection } from "../right-hand-panel"
import { type Session, type SessionState, ago, money, number } from "./data"
import { Facts, ListRow, PageHeader, ReadSection, StateLabel, ThreeColumn, useHarness } from "./parts"

const FILTERS: Array<SessionState | "All"> = ["All", "Running", "Needs you", "Failed", "Idle", "Stopped"]
const SPEAKER = { you: "You", agent: "Agent", tool: "Tool", foreman: "Foreman" }

// Sessions: the list beside the selected session's live transcript (Three-column).
// Details and actions open in the right-hand panel (rule 21).
export function SessionsSection() {
  const { sessions, link, setLink } = useHarness()
  const search = link.get("q") ?? ""
  const filter = link.get("state") ?? "All"
  const shown = sessions
    .filter((s) => (filter === "All" || s.state === filter) && `${s.title} ${s.repo}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.ago - b.ago)
  const selected = sessions.find((s) => s.id === link.get("session"))
  const count = (state: string) => sessions.filter((s) => state === "All" || s.state === state).length
  return (
    <ThreeColumn
      selected={selected !== undefined}
      back="Sessions"
      onBack={() => setLink({ session: null })}
      list={
        <>
          <h1 className="text-xl font-title">Sessions</h1>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search sessions"
              placeholder="Search sessions"
              className="pl-9"
              value={search}
              onChange={(event) => setLink({ q: event.target.value })}
            />
          </div>
          <div role="group" aria-label="Filter by state" className="flex flex-wrap gap-1">
            {FILTERS.map((state) => (
              <Button
                key={state}
                size="xs"
                variant={filter === state ? "secondary" : "ghost"}
                aria-pressed={filter === state}
                onClick={() => setLink({ state: state === "All" ? null : state })}
              >
                {state} <span className="text-faint">({count(state)})</span>
              </Button>
            ))}
          </div>
          {shown.length === 0 ? (
            <Empty className="border-0">
              <EmptyHeader>
                <EmptyTitle>No sessions match</EmptyTitle>
                <EmptyDescription>Try another word, or show every state.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="secondary" size="sm" onClick={() => setLink({ q: null, state: null })}>
                  Clear the search and filter
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <ul className="grid gap-1">
              {shown.map((s) => (
                <ListRow key={s.id} selected={s.id === selected?.id} onClick={() => setLink({ session: s.id })}>
                  <span className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate font-label">{s.title}</span>
                    <span className="shrink-0 text-xs text-faint">{ago(s.ago)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <StateLabel state={s.state} />
                    <span className="truncate text-xs text-muted-foreground">{s.repo}</span>
                  </span>
                </ListRow>
              ))}
            </ul>
          )}
        </>
      }
      item={selected ? <SessionView key={selected.id} session={selected} /> : <NothingSelected />}
    />
  )
}

function NothingSelected() {
  return (
    <Empty className="m-auto border-0">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BotIcon />
        </EmptyMedia>
        <EmptyTitle>Pick a session</EmptyTitle>
        <EmptyDescription>Its transcript shows here, live while it runs.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

// Changes one session, the way one atomic save on the server would.
function useUpdate(id: string) {
  const { setSessions } = useHarness()
  return (patch: Partial<Session> | ((s: Session) => Partial<Session>)) =>
    setSessions((all) => all.map((s) => (s.id === id ? { ...s, ...(typeof patch === "function" ? patch(s) : patch) } : s)))
}

function SessionView({ session }: { session: Session }) {
  const { openPanel, panel } = useHarness()
  const update = useUpdate(session.id)
  const [failureShown, setFailureShown] = useState(true)
  const retry = () =>
    update((s) => ({
      state: "Running",
      failure: undefined,
      ago: 0,
      lines: [...s.lines, { id: `r${Date.now()}`, from: "you", text: "Retry the last turn.", ago: 0 }],
      script: [
        "Retrying on a fresh box. I'll run the suite in two halves so it fits in one turn.",
        "$ npx playwright test checkout --repeat-each 10 --project webkit --shard 1/2\n  10/10 passed",
        "$ npx playwright test checkout --repeat-each 10 --project webkit --shard 2/2\n  10/10 passed",
        "The fix holds: 20 of 20 runs pass on Safari. Pushing fix/checkout-flake.",
      ],
    }))
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 px-4 pt-3 @md:px-8 @3xl:pt-6">
        <PageHeader trail={[["Sessions", "sessions"]]} title={session.title}>
          <Button
            variant="secondary"
            aria-expanded={panel?.kind === "session"}
            onClick={() => openPanel({ kind: "session", id: session.id })}
          >
            <PanelRightOpenIcon /> Details and actions
          </Button>
        </PageHeader>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <StateLabel state={session.state} />
          <span>{session.repo}</span>
          <span className="font-mono text-xs">{session.branch}</span>
          <span>{session.persona} on {session.model}</span>
        </p>
        {session.state === "Failed" && failureShown && (
          <Alert variant="destructive">
            <AlertTitle>The last turn failed.</AlertTitle>
            <AlertDescription>{session.failure}</AlertDescription>
            <AlertAction className="flex gap-1">
              <Button size="sm" variant="secondary" onClick={retry}>
                <RotateCwIcon /> Retry the turn
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label="Dismiss" onClick={() => setFailureShown(false)}>
                <XIcon />
              </Button>
            </AlertAction>
          </Alert>
        )}
        {session.state === "Needs you" && (
          <Alert>
            <AlertTitle>The agent asks you something.</AlertTitle>
            <AlertDescription>{session.question} Answer below and it picks up again.</AlertDescription>
          </Alert>
        )}
      </div>
      <Transcript session={session} />
      <Composer session={session} />
    </div>
  )
}

function Transcript({ session }: { session: Session }) {
  return (
    <MessageScrollerProvider autoScroll>
      <MessageScroller className="min-h-0 flex-1">
        <MessageScrollerViewport aria-label="Transcript" aria-live="polite" className="px-4 pt-4 @md:px-8">
          <MessageScrollerContent className="max-w-4xl">
            {session.lines.map((line) => (
              <MessageScrollerItem key={line.id} messageId={line.id}>
                <Message align={line.from === "you" ? "end" : "start"}>
                  <MessageContent>
                    <MessageHeader className="gap-2">
                      {SPEAKER[line.from]} <span className="font-normal text-faint">{ago(line.ago)}</span>
                    </MessageHeader>
                    <Bubble variant={line.from === "you" ? "default" : line.from === "tool" ? "outline" : line.from === "foreman" ? "tinted" : "muted"}>
                      <BubbleContent className={cn(line.from === "tool" && "font-mono text-xs whitespace-pre-wrap")}>{line.text}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>
            ))}
            {session.state === "Running" && (
              <p className="flex items-center gap-2 px-3 pb-2 text-xs text-muted-foreground">
                <StateLabel state="Running" /> {session.script.length > 0 ? "Working…" : "Waiting for the review check."}
              </p>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

// Sends the next prompt, or steers the turn that runs now. A stopped session shows
// the box disabled, with the reason (rule 15).
function Composer({ session }: { session: Session }) {
  const { setCrews } = useHarness()
  const update = useUpdate(session.id)
  const [draft, setDraft] = useState("")
  const stopped = session.state === "Stopped"
  const running = session.state === "Running"
  const label = running ? "Steer the running turn" : session.state === "Needs you" ? "Answer the agent" : "Send the next prompt"
  const send = () => {
    if (draft.trim() === "" || stopped) return
    update((s) => ({
      state: "Running",
      question: undefined,
      failure: undefined,
      ago: 0,
      lines: [...s.lines, { id: `y${Date.now()}`, from: "you", text: draft, ago: 0 }],
      script: running ? [`Steering: ${draft}`, ...s.script] : ["Got it. Picking this up now.", "Done. The change is pushed to the same branch."],
    }))
    // An answered question unblocks the crew task it belongs to.
    if (session.state === "Needs you")
      setCrews((all) =>
        all.map((crew) => {
          const task = crew.tasks.Blocked.find((t) => t.session === session.id)
          if (task === undefined) return crew
          return {
            ...crew,
            tasks: {
              ...crew.tasks,
              Blocked: crew.tasks.Blocked.filter((t) => t !== task),
              Open: [...crew.tasks.Open, { ...task, note: "Running again after your answer." }],
            },
          }
        })
      )
    setDraft("")
  }
  return (
    <form
      className="flex items-end gap-2 border-t px-4 pt-3 pb-24 @md:px-8 @md:pb-3"
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
    >
      <Textarea
        aria-label={label}
        placeholder={stopped ? "This session is stopped. Hand it over to carry on." : label}
        disabled={stopped}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            send()
          }
        }}
        className="min-h-10 flex-1 bg-card"
      />
      <Button type="submit" size="icon-lg" aria-label={running ? "Steer" : "Send"} disabled={stopped}>
        {running ? <ArrowRightLeftIcon /> : <SendIcon />}
      </Button>
    </form>
  )
}

// The right-hand panel for one session: read-only first, an edit button per section,
// and the actions that act on the session.
export function SessionPanel({ session }: { session: Session }) {
  const { crews, setSessions, setLink, openPanel, go } = useHarness()
  const update = useUpdate(session.id)
  const crew = crews.find((c) => c.id === session.crew)
  const [confirm, setConfirm] = useState("")
  const stopped = session.state === "Stopped"
  const handOver = () => {
    const id = `s-${Math.random().toString(16).slice(2, 6)}`
    setSessions((all) => [
      {
        ...session,
        id,
        title: `${session.title} (handover)`,
        state: "Running",
        failure: undefined,
        question: undefined,
        ago: 0,
        startedAgo: 0,
        tokens: 0,
        cost: 0,
        box: "box-eu-15",
        lines: [{ id: `h${id}`, from: "foreman", text: `Carry on from session ${session.id}. Read its transcript first.`, ago: 0 }],
        script: ["Reading the old transcript.", "Picked up where the last session stopped."],
      },
      ...all.map((s) => (s.id === session.id ? { ...s, state: "Stopped" as const } : s)),
    ])
    openPanel(null)
    setLink({ session: id })
  }
  return (
    <>
      <ReadSection title="Status" description="What the session is doing and what it has used.">
        <Facts
          facts={{
            State: <StateLabel state={session.state} />,
            Box: <span className="font-mono text-xs">{session.box}</span>,
            Started: ago(session.startedAgo),
            "Last activity": ago(session.ago),
            Tokens: number.format(session.tokens),
            Cost: money.format(session.cost),
          }}
        />
      </ReadSection>
      <PanelSection
        title="Setup"
        description="The name you see, and the model the next turn runs on."
        fields={{ Title: session.title, Model: session.model }}
        onSave={(name, value) => update(name === "Title" ? { title: value } : { model: value })}
      />
      <ReadSection title="Where it works" description="The repository, branch and crew of this session.">
        <Facts
          facts={{
            Repository: session.repo,
            Branch: <span className="font-mono text-xs">{session.branch}</span>,
            Persona: session.persona,
            Crew: crew ? (
              <Button variant="link" size="sm" className="h-auto p-0" onClick={() => go("crews", { crew: crew.id })}>
                {crew.name}
              </Button>
            ) : (
              "None"
            ),
          }}
        />
      </ReadSection>
      <ReadSection title="Actions" description="Stop the session, or carry on in a fresh one.">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={stopped} onClick={() => update({ state: "Stopped", script: [] })}>
            Stop the session
          </Button>
          <Button variant="secondary" onClick={handOver}>
            Hand over to a new session
          </Button>
        </div>
        {stopped && <p className="text-xs text-faint">This session is already stopped, so it can't stop again.</p>}
      </ReadSection>
      <ReadSection title="Delete" description="Deletes the session and its transcript. This can't be undone.">
        <Field>
          <FieldLabel htmlFor="delete-session">Type the session's name to delete it</FieldLabel>
          <Input id="delete-session" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          <FieldDescription>Type: {session.title}</FieldDescription>
        </Field>
        <Button
          variant="destructive"
          className="justify-self-start"
          disabled={confirm !== session.title}
          onClick={() => {
            setSessions((all) => all.filter((s) => s.id !== session.id))
            openPanel(null)
            setLink({ session: null })
          }}
        >
          Delete the session
        </Button>
      </ReadSection>
    </>
  )
}
