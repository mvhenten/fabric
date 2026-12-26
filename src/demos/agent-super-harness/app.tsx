import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  BellIcon,
  BotIcon,
  CheckIcon,
  HistoryIcon,
  HomeIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import { ColorModeMenuGroup } from "@/components/shell/ColorModeMenuGroup"
import { ColorThemeMenuGroup } from "@/components/shell/ColorThemeMenuGroup"
import { TabBar } from "@/components/shell/TabBar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "cn"

import { RightPanel } from "../right-hand-panel"
import { CrewPanel, CrewsSection, TaskPanel } from "./crews"
import { CREWS, type Crew, PERSONAS, SESSIONS, type Session, TURNS } from "./data"
import { CrewLink, RepositoryLink, SessionLink } from "./links"
import { OverviewSection } from "./overview"
import { HarnessContext, type Panel, type Section, useHarness } from "./parts"
import { PersonaPanel } from "./personas"
import { SessionPanel, SessionsSection } from "./sessions"
import { TurnPanel, TurnsSection } from "./turns"

const SECTIONS: Array<{ id: Section; label: string; icon: typeof HomeIcon }> = [
  { id: "overview", label: "Overview", icon: HomeIcon },
  { id: "sessions", label: "Sessions", icon: BotIcon },
  { id: "crews", label: "Crews", icon: UsersIcon },
  { id: "turns", label: "Turns", icon: HistoryIcon },
]

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false } },
})

// The link holds what the user sees, the selected persona included. Other open panels never go in it.
function useLink(onMove: () => void) {
  const [link, setLinkState] = useState(() => new URLSearchParams(window.location.search))
  // A followed link and Back both change the address; the panel over the old page closes.
  useEffect(() => {
    const move = () => {
      setLinkState(new URLSearchParams(window.location.search))
      onMove()
    }
    window.addEventListener("popstate", move)
    return () => window.removeEventListener("popstate", move)
  }, [])
  const setLink = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key)
      else next.set(key, value)
    }
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname)
    setLinkState(next)
  }
  return [link, setLink] as const
}

// Running sessions stream their next line every few seconds, the way a WebSocket
// would deliver it. A hidden tab doesn't update; it catches up when looked at.
function useLiveTranscripts(setSessions: (update: (all: Session[]) => Session[]) => void) {
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return
      setSessions((all) =>
        all.map((s) => {
          if (s.state !== "Running" || s.script.length === 0) return s
          const [text, ...rest] = s.script
          const from = text.startsWith("$ ") || text.startsWith("edit ") ? "tool" : "agent"
          return { ...s, ago: 0, tokens: s.tokens + 1800, lines: [...s.lines, { id: `live-${s.id}-${s.lines.length}`, from, text, ago: 0 }], script: rest }
        })
      )
    }, 2800)
    return () => clearInterval(timer)
  }, [setSessions])
}

export default function AgentSuperHarness() {
  const [sessions, setSessions] = useState<Session[]>(SESSIONS)
  const [crews, setCrews] = useState<Crew[]>(CREWS)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [link, setLink] = useLink(() => setPanel(null))
  const [collapsed, setCollapsed] = useState(false)
  const [read, setRead] = useState<Set<string>>(new Set())
  useLiveTranscripts(setSessions)
  const section = (link.get("section") as Section | null) ?? "sessions"
  const go = (next: Section, patch: Record<string, string | null> = {}) => setLink({ section: next === "sessions" ? null : next, persona: null, ...patch })
  // Only one panel is open at a time, so another panel takes the persona's place.
  const openPanel = (next: Panel | null) => {
    setPanel(next)
    if (next) setLink({ persona: null })
  }
  const persona = Object.keys(PERSONAS).find((name) => name === link.get("persona")) as keyof typeof PERSONAS | undefined
  const notices = noticesFor(sessions)
  const unread = notices.filter((n) => !read.has(n.id)).length
  const harness = { sessions, setSessions, crews, setCrews, link, setLink, go, panel, openPanel }
  return (
    <QueryClientProvider client={client}>
      <HarnessContext.Provider value={harness}>
        <TooltipProvider delay={300}>
          <div className="@container relative flex h-full overflow-hidden wash text-foreground">
            <aside
              className={cn(
                "hidden h-full shrink-0 flex-col gap-6 px-3 py-5 transition-[width] duration-200 @md:flex",
                collapsed ? "w-[76px]" : "w-[248px]"
              )}
            >
              <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
                <a href="/" className={cn("flex h-10 items-center px-3 text-[1.05rem] tracking-[.03em]", collapsed && "px-0")}>
                  {collapsed ? "H" : "harness"}
                </a>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={cn(!collapsed && "ml-auto")}
                  aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
                  onClick={() => setCollapsed(!collapsed)}
                >
                  {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
                </Button>
              </div>
              <nav aria-label="Sections" className="sidebar-nav grid gap-1">
                {SECTIONS.map((item) => (
                  <Tooltip key={item.id} disabled={!collapsed}>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          aria-current={item.id === section ? "page" : undefined}
                          onClick={() => go(item.id)}
                          className={cn(
                            "flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs",
                            collapsed && "justify-center px-0"
                          )}
                        />
                      }
                    >
                      <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
                      {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
                    </TooltipTrigger>
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  </Tooltip>
                ))}
              </nav>
              <Button
                variant="ghost"
                className={cn(collapsed ? "justify-center" : "justify-start px-3")}
                aria-label="Settings"
                render={<a href="/settings/" />}
                nativeButton={false}
              >
                <SettingsIcon />
                {!collapsed && "Settings"}
              </Button>
            </aside>
            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex h-14 shrink-0 items-center gap-2 px-4 @md:px-6">
                <TopSearch section={section} />
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative ml-auto"
                  aria-label={`Notifications, ${unread} unread`}
                  aria-expanded={panel?.kind === "notifications"}
                  onClick={() => openPanel({ kind: "notifications" })}
                >
                  <BellIcon />
                  {unread > 0 && <Badge className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px]">{unread}</Badge>}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Account" />}>
                    <UserIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <ColorThemeMenuGroup />
                    <ColorModeMenuGroup />
                    <DropdownMenuItem render={<a href="/settings/" />}>Preferences</DropdownMenuItem>
                    <DropdownMenuItem render={<a href="/" />}>Back to Fabric</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </header>
              <main className="min-h-0 flex-1">
                {section === "overview" && <OverviewSection />}
                {section === "sessions" && <SessionsSection />}
                {section === "crews" && <CrewsSection />}
                {section === "turns" && <TurnsSection />}
              </main>
            </div>
            {/* Phones and portrait tablets: a floating tab bar replaces the sidebar. */}
            <TabBar
              className="@md:hidden"
              tabs={SECTIONS.map((item) => ({ ...item, current: item.id === section, onClick: () => go(item.id) }))}
            />
            {panel && <OpenPanel panel={panel} notices={notices} read={read} setRead={setRead} />}
            {persona && (
              <RightPanel title={persona} description="Persona" onClose={() => setLink({ persona: null })}>
                <PersonaPanel persona={persona} />
              </RightPanel>
            )}
          </div>
        </TooltipProvider>
      </HarnessContext.Provider>
    </QueryClientProvider>
  )
}

function OpenPanel({
  panel,
  notices,
  read,
  setRead,
}: {
  panel: Panel
  notices: Notice[]
  read: Set<string>
  setRead: (update: (all: Set<string>) => Set<string>) => void
}) {
  const { sessions, crews, openPanel, go } = useHarness()
  const close = () => openPanel(null)
  if (panel.kind === "notifications") {
    const markRead = (ids: string[]) => setRead((all) => new Set([...all, ...ids]))
    return (
      <RightPanel title="Notifications" onClose={close}>
        {[...new Set(notices.map((n) => n.day))].map((day) => (
          <section key={day} className="grid gap-4">
            <h3 className="text-xs tracking-label text-faint uppercase">{day}</h3>
            {[...new Set(notices.filter((n) => n.day === day).map((n) => n.type))].map((type) => {
              const group = notices.filter((n) => n.day === day && n.type === type)
              return (
                <div key={type} className="grid gap-1.5">
                  <div className="flex items-center text-sm">
                    <span className="font-label">{type}</span>
                    <Button variant="link" size="sm" className="ml-auto" onClick={() => markRead(group.map((n) => n.id))}>
                      Mark all read
                    </Button>
                  </div>
                  {group.map((notice) => (
                    <article
                      key={notice.id}
                      data-read={read.has(notice.id)}
                      className="grid gap-2 rounded-md border bg-background p-3 text-sm data-[read=true]:opacity-60"
                    >
                      <p>{notice.text}</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            markRead([notice.id])
                            close()
                            go(notice.target[0], notice.target[1])
                          }}
                        >
                          {notice.action}
                        </Button>
                        <Button size="sm" variant="ghost" disabled={read.has(notice.id)} onClick={() => markRead([notice.id])}>
                          <CheckIcon /> Mark read
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              )
            })}
          </section>
        ))}
      </RightPanel>
    )
  }
  if (panel.kind === "session") {
    const session = sessions.find((s) => s.id === panel.id)
    if (session === undefined) return null
    return (
      <RightPanel title={session.title} description={<><RepositoryLink repo={session.repo} /> · {session.id}</>} onClose={close}>
        <SessionPanel key={session.id} session={session} />
      </RightPanel>
    )
  }
  if (panel.kind === "turn")
    return (
      <RightPanel title={`Turn #${panel.turn.id}`} description={<SessionLink id={panel.turn.session}>{panel.turn.sessionTitle}</SessionLink>} onClose={close}>
        <TurnPanel turn={panel.turn} />
      </RightPanel>
    )
  const crew = crews.find((c) => c.id === (panel.kind === "crew" ? panel.id : panel.crew))
  if (crew === undefined) return null
  if (panel.kind === "crew")
    return (
      <RightPanel title={crew.name} description={<RepositoryLink repo={crew.repo} />} onClose={close}>
        <CrewPanel crew={crew} />
      </RightPanel>
    )
  const task = [...crew.tasks.Open, ...crew.tasks.Blocked, ...crew.tasks.Done].find((t) => t.id === panel.task)
  if (task === undefined) return null
  return (
    <RightPanel title={task.title} description={<CrewLink crew={crew} />} onClose={close}>
      <TaskPanel crew={crew} task={task} />
    </RightPanel>
  )
}

type Notice = {
  id: string
  day: string
  type: string
  text: string
  action: string
  target: [Section, Record<string, string | null>]
}

// Notifications group by day, then by type, and each carries its action.
function noticesFor(sessions: Session[]): Notice[] {
  const open = (s: Session): Notice["target"] => ["sessions", { session: s.id, state: null, q: null }]
  return [
    ...sessions
      .filter((s) => s.state === "Needs you")
      .map((s) => ({ id: `q-${s.id}`, day: "Today", type: "Questions", text: `${s.title}: ${s.question}`, action: "Answer", target: open(s) })),
    ...sessions
      .filter((s) => s.state === "Failed")
      .map((s) => ({ id: `f-${s.id}`, day: "Today", type: "Failed turns", text: `${s.title}: ${s.failure}`, action: "Open the session", target: open(s) })),
    {
      id: "pr-233",
      day: "Today",
      type: "Pull requests",
      text: "Upgrade the iOS app to the new SDK opened #233. Its build is green.",
      action: "Open the session",
      target: ["sessions", { session: "s-5e12", state: null, q: null }],
    },
    {
      id: "crew-done",
      day: "Yesterday",
      type: "Crews",
      text: "Quarterly dependency bumps reached its goal: 3 of 3 tasks merged.",
      action: "Open the crew",
      target: ["crews", { crew: "c-q4-deps" }],
    },
  ]
}

// The one search, in the top bar. It searches the current section: in Sessions and
// Turns it filters the list, and the link holds the search. Elsewhere it finds sessions,
// crews and turns.
function TopSearch({ section }: { section: Section }) {
  const { link, setLink } = useHarness()
  if (section === "sessions")
    return <ListSearch label="Search sessions" value={link.get("q") ?? ""} onChange={(q) => setLink({ q })} />
  if (section === "turns")
    return <ListSearch label="Search prompts and sessions" value={link.get("tq") ?? ""} onChange={(tq) => setLink({ tq, page: null })} />
  return <FindAnything />
}

function ListSearch({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div role="search" className="relative max-w-md flex-1">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input type="search" aria-label={label} placeholder={label} className="bg-card pl-9" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}

// Finds sessions, crews and turns, grouped by type. A result opens its
// item. There is no Command-K palette.
function FindAnything() {
  const { sessions, crews, go, openPanel } = useHarness()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const text = query.trim().toLowerCase()
  const groups = [
    {
      type: "Sessions",
      hits: sessions
        .filter((s) => `${s.title} ${s.repo} ${s.branch}`.toLowerCase().includes(text))
        .slice(0, 5)
        .map((s) => ({ key: s.id, label: s.title, hint: s.repo, pick: () => go("sessions", { session: s.id, state: null, q: null }) })),
    },
    {
      type: "Crews",
      hits: crews
        .filter((c) => `${c.name} ${c.goal}`.toLowerCase().includes(text))
        .slice(0, 5)
        .map((c) => ({ key: c.id, label: c.name, hint: c.repo, pick: () => go("crews", { crew: c.id }) })),
    },
    {
      type: "Turns",
      hits: TURNS.filter((t) => `${t.prompt} #${t.id}`.toLowerCase().includes(text))
        .slice(0, 5)
        .map((t) => ({
          key: String(t.id),
          label: `#${t.id} ${t.prompt}`,
          hint: t.sessionTitle,
          pick: () => {
            go("turns")
            openPanel({ kind: "turn", turn: t })
          },
        })),
    },
  ].filter((group) => group.hits.length > 0)
  return (
    <div
      className="relative max-w-md flex-1"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false)
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        aria-label="Search"
        placeholder="Search sessions, crews and turns"
        className="bg-card pl-9"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
      />
      {open && text !== "" && (
        <div className="absolute inset-x-0 top-11 z-30 grid max-h-[70dvh] gap-3 overflow-y-auto rounded-lg bg-card p-3 shadow-float">
          {groups.length === 0 && <p className="px-2 text-sm text-muted-foreground">Nothing matches "{query}". Try a repository or a prompt.</p>}
          {groups.map((group) => (
            <section key={group.type}>
              <h3 className="px-2 text-xs tracking-label text-faint uppercase">{group.type}</h3>
              {group.hits.map((hit) => (
                <button
                  key={hit.key}
                  type="button"
                  onClick={() => {
                    hit.pick()
                    setOpen(false)
                  }}
                  className="grid w-full gap-0.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                >
                  <span className="truncate">{hit.label}</span>
                  <span className="truncate text-xs text-muted-foreground">{hit.hint}</span>
                </button>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
