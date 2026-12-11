import {
  BellIcon,
  CalendarIcon,
  FolderKanbanIcon,
  HomeIcon,
  LineChartIcon,
  ListTodoIcon,
  MoreHorizontalIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  UserIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "cn"

import { BoardView } from "./board"
import { CalendarTasks } from "./calendar"
import { type Facet, PEOPLE, SAMPLE_TASKS, type Task, type TaskQuery, matches, queryTasks } from "./data"
import { GanttTasks } from "./gantt"
import { ListTasks } from "./list"
import { NewTaskWizard } from "./new-task-wizard"
import { NotificationsPanel } from "./notifications"
import { TaskPanel } from "./task-panel"

const VIEWS = { board: "Board", list: "List", gantt: "Gantt", calendar: "Calendar" } as const
type View = keyof typeof VIEWS

const FACETS: { facet: Facet; label: string }[] = [
  { facet: "stage", label: "Stage" },
  { facet: "priority", label: "Priority" },
  { facet: "assignee", label: "Assignee" },
]

const SECTIONS = [
  { label: "Home", icon: HomeIcon },
  { label: "Projects", icon: FolderKanbanIcon },
  { label: "My tasks", icon: ListTodoIcon },
  { label: "Calendar", icon: CalendarIcon },
  { label: "People", icon: UsersIcon },
  { label: "Reports", icon: LineChartIcon },
]

const NO_FILTERS: Record<Facet, string[]> = { stage: [], priority: [], assignee: [] }

// The link holds the view, the search, filters, sort, page and the selected task
// (rule 8); never an open edit.
function readUrl() {
  const params = new URLSearchParams(window.location.search)
  const list = (key: string) => params.get(key)?.split(",").filter(Boolean) ?? []
  const view = params.get("view")
  return {
    view: (view && view in VIEWS ? view : "board") as View,
    task: params.get("task"),
    query: {
      search: params.get("q") ?? "",
      filters: { stage: list("stage"), priority: list("priority"), assignee: list("assignee") },
      sort: { id: params.get("sort") ?? "due", desc: params.get("desc") === "1" },
      page: Number(params.get("page") ?? 0),
    } satisfies TaskQuery,
  }
}

function writeUrl(view: View, query: TaskQuery, task: string | null) {
  const params = new URLSearchParams()
  if (view !== "board") params.set("view", view)
  if (query.search) params.set("q", query.search)
  for (const { facet } of FACETS) if (query.filters[facet].length) params.set(facet, query.filters[facet].join(","))
  if (query.sort.id !== "due") params.set("sort", query.sort.id)
  if (query.sort.desc) params.set("desc", "1")
  if (query.page) params.set("page", String(query.page))
  if (task) params.set("task", task)
  const search = params.toString()
  window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname)
}

// The theme follows the Fabric site's own pick, kept under the same key.
type Theme = "light" | "dark" | "auto"
function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("starlight-theme") || "auto") as Theme)
  useEffect(() => {
    const light = window.matchMedia("(prefers-color-scheme: light)").matches
    document.documentElement.dataset.theme = theme === "auto" ? (light ? "light" : "dark") : theme
    localStorage.setItem("starlight-theme", theme === "auto" ? "" : theme)
  }, [theme])
  return [theme, setTheme] as const
}

type Panel = { kind: "task"; id: string } | { kind: "notifications" } | null

// A sample project app: the same tasks as a board, a list, a Gantt chart and a
// calendar (the Board layout). Every change saves at once into local state; there is
// no backend.
export default function TaskBoardApp() {
  const initial = useState(readUrl)[0]
  const [tasks, setTasks] = useState(SAMPLE_TASKS)
  const [view, setView] = useState<View>(initial.view)
  const [query, setQuery] = useState<TaskQuery>(initial.query)
  const [panel, setPanel] = useState<Panel>(initial.task ? { kind: "task", id: initial.task } : null)
  const [creating, setCreating] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(() => window.matchMedia("(min-width: 72rem)").matches)
  const [theme, setTheme] = useTheme()

  const selectedId = panel?.kind === "task" ? panel.id : null
  const selected = tasks.find((task) => task.id === selectedId)
  useEffect(() => writeUrl(view, query, selected ? selected.id : null), [view, query, selected])

  const result = queryTasks(tasks, query)
  const patchQuery = (patch: Partial<TaskQuery>) => setQuery((q) => ({ ...q, page: 0, ...patch }))
  const toggle = (facet: Facet, value: string) =>
    patchQuery({
      filters: {
        ...query.filters,
        [facet]: query.filters[facet].includes(value)
          ? query.filters[facet].filter((v) => v !== value)
          : [...query.filters[facet], value],
      },
    })
  const active = FACETS.flatMap(({ facet }) => query.filters[facet].map((value) => ({ facet, value })))
  const clearAll = () => patchQuery({ search: "", filters: NO_FILTERS })
  const open = (id: string) => setPanel({ kind: "task", id })
  const save = (patch: Partial<Task>) =>
    setTasks((all) => all.map((task) => (task.id === selectedId ? { ...task, ...patch } : task)))
  const create = (task: Task) => {
    setTasks((all) => [...all, task])
    // The new task shows where the user lands, so filters that hide it go.
    if (!matches(task, query)) clearAll()
    setCreating(false)
  }

  const views = { tasks: result.found, selectedId, onOpen: open, onChange: setTasks }

  return (
    <TooltipProvider delay={300}>
      <div className="not-content @container relative flex h-dvh overflow-hidden wash text-[14px] leading-normal text-foreground">
        {/* The sidebar collapses Outlook-style to icons; phones get the tab bar below. */}
        <aside
          className={cn(
            "hidden h-full shrink-0 flex-col gap-6 px-3 py-5 transition-[width] duration-200 motion-reduce:transition-none @3xl:flex",
            collapsed ? "w-[76px]" : "w-[240px]"
          )}
        >
          <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
            <a href="/" className={cn("flex h-10 items-center px-3 text-[1.05rem] tracking-[.03em]", collapsed && "px-0")}>
              {collapsed ? "F" : "fabric"}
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
          <nav aria-label="Sections" className="grid gap-1">
            {SECTIONS.map((item) => {
              const current = item.label === "Projects"
              return (
                <Tooltip key={item.label}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        aria-current={current ? "page" : undefined}
                        aria-disabled={!current || undefined}
                        className={cn(
                          "flex h-10 items-center gap-3 rounded-full px-3 text-sm text-muted-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
                          collapsed && "justify-center px-0"
                        )}
                      />
                    }
                  >
                    <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
                    {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    {current ? item.label : `${item.label} is not part of this demo`}
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </nav>
          <Button
            variant="ghost"
            className={cn("mt-auto", collapsed ? "justify-center" : "justify-start px-3")}
            aria-label="Settings"
            render={<a href="/settings/" />}
            nativeButton={false}
          >
            <SettingsIcon />
            {!collapsed && "Settings"}
          </Button>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            tasks={tasks}
            theme={theme}
            onTheme={setTheme}
            onOpen={open}
            onPerson={(person) => patchQuery({ filters: { ...NO_FILTERS, assignee: [person] }, search: "" })}
            onNotifications={() => setPanel({ kind: "notifications" })}
          />

          <main className="flex min-h-0 flex-1 flex-col px-4 pt-3 pb-24 @3xl:px-8 @3xl:pb-6">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#">Projects</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Website relaunch</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <h1 className="mt-1 text-xl font-title">Website relaunch</h1>
            <Tabs value={view} onValueChange={(next) => setView(next as View)} className="mt-3">
              <TabsList>
                {Object.entries(VIEWS).map(([value, label]) => (
                  <TabsTrigger key={value} value={value}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* The same search and filters hold across all four views. */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                {filtersOpen ? <PanelLeftCloseIcon /> : <SlidersHorizontalIcon />} Filters
              </Button>
              <div className="relative w-full max-w-64 min-w-40 flex-1">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search tasks"
                  placeholder="Search tasks"
                  className="pl-9"
                  value={query.search}
                  onChange={(event) => patchQuery({ search: event.target.value })}
                />
              </div>
              {active.map(({ facet, value }) => (
                <Badge
                  key={facet + value}
                  variant="secondary"
                  render={<button type="button" aria-label={`Remove the filter ${value}`} onClick={() => toggle(facet, value)} />}
                >
                  {value} <XIcon />
                </Badge>
              ))}
              {(active.length > 0 || query.search) && (
                <Button variant="link" size="sm" onClick={clearAll}>
                  Clear all
                </Button>
              )}
              <span className="ml-auto text-sm text-muted-foreground">{result.total} tasks</span>
              <Button onClick={() => setCreating(true)}>
                <PlusIcon /> New task
              </Button>
            </div>

            <div className="mt-4 flex min-h-0 flex-1 gap-6">
              {filtersOpen && (
                <aside aria-label="Filters" className="grid w-full shrink-0 content-start gap-5 overflow-y-auto @5xl:w-52">
                  {FACETS.map(({ facet, label }) => (
                    <fieldset key={facet} className="grid gap-2">
                      <legend className="mb-1 text-xs tracking-label text-faint uppercase">{label}</legend>
                      {result.facets[facet].map(({ value, count }) => (
                        <Label key={value} className="flex items-center gap-2 font-body">
                          <Checkbox checked={query.filters[facet].includes(value)} onCheckedChange={() => toggle(facet, value)} />
                          {value} <span className="text-faint">({count})</span>
                        </Label>
                      ))}
                    </fieldset>
                  ))}
                  <Button variant="secondary" className="@5xl:hidden" onClick={() => setFiltersOpen(false)}>
                    Show {result.total} tasks
                  </Button>
                </aside>
              )}
              <section
                aria-label={VIEWS[view]}
                className={cn("flex min-h-0 min-w-0 flex-1 flex-col", filtersOpen && "hidden @5xl:flex")}
              >
                {result.total === 0 ? (
                  <Empty className="rounded-xl border border-dashed">
                    <EmptyHeader>
                      <EmptyTitle>No tasks match</EmptyTitle>
                      <EmptyDescription>Nothing in this project fits the search and filters you picked.</EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button variant="secondary" onClick={clearAll}>
                        Clear the search and filters
                      </Button>
                    </EmptyContent>
                  </Empty>
                ) : view === "board" ? (
                  <BoardView {...views} />
                ) : view === "list" ? (
                  <ListTasks
                    rows={result.rows}
                    total={result.total}
                    query={query}
                    selectedId={selectedId}
                    onQuery={(patch) => setQuery((q) => ({ ...q, ...patch }))}
                    onOpen={open}
                  />
                ) : view === "gantt" ? (
                  <GanttTasks {...views} onCreate={() => setCreating(true)} />
                ) : (
                  <CalendarTasks {...views} />
                )}
              </section>
            </div>
          </main>
        </div>

        {/* Phones and portrait tablets: a floating tab bar replaces the sidebar. */}
        <nav
          aria-label="Sections"
          className="absolute inset-x-4 bottom-4 z-10 flex justify-around rounded-full bg-card p-1 shadow-float @3xl:hidden"
        >
          {[...SECTIONS.slice(0, 4), { label: "More", icon: MoreHorizontalIcon }].map((item) => (
            <button
              key={item.label}
              type="button"
              aria-current={item.label === "Projects" ? "page" : undefined}
              aria-disabled={item.label !== "Projects" || undefined}
              className="flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] text-muted-foreground aria-[current=page]:text-foreground aria-disabled:opacity-60"
            >
              <item.icon className="size-5" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Only one right-hand panel is open at a time. */}
        {selected && <TaskPanel key={selected.id} task={selected} onSave={save} onClose={() => setPanel(null)} />}
        {panel?.kind === "notifications" && (
          <NotificationsPanel tasks={tasks} onOpen={open} onClose={() => setPanel(null)} />
        )}
        {creating && <NewTaskWizard onCreate={create} onExit={() => setCreating(false)} />}
      </div>
    </TooltipProvider>
  )
}

// The top bar: search across the app, notifications and the account menu. Search
// results group by type; a task opens in the panel, a person filters the board.
function TopBar({
  tasks,
  theme,
  onTheme,
  onOpen,
  onPerson,
  onNotifications,
}: {
  tasks: Task[]
  theme: Theme
  onTheme: (theme: Theme) => void
  onOpen: (id: string) => void
  onPerson: (person: string) => void
  onNotifications: () => void
}) {
  const [text, setText] = useState("")
  const term = text.trim().toLowerCase()
  const groups = term
    ? [
        {
          label: "Tasks",
          items: tasks
            .filter((t) => t.title.toLowerCase().includes(term))
            .slice(0, 5)
            .map((t) => ({ key: t.id, label: t.title, hint: t.stage, pick: () => onOpen(t.id) })),
        },
        {
          label: "People",
          items: PEOPLE.filter((p) => p.toLowerCase().includes(term)).map((p) => ({
            key: p,
            label: p,
            hint: `${tasks.filter((t) => t.assignee === p).length} tasks`,
            pick: () => onPerson(p),
          })),
        },
      ].filter((group) => group.items.length > 0)
    : []
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-4 @3xl:px-8">
      <div className="relative max-w-md flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search everything"
          placeholder="Search tasks and people"
          className="pl-9"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setText("")}
          onBlur={() => setText("")}
        />
        {term && (
          <div className="absolute inset-x-0 top-full z-30 mt-1 grid gap-2 rounded-lg border bg-popover p-2 text-sm shadow-float">
            {groups.length === 0 && <p className="p-2 text-muted-foreground">Nothing found for “{text.trim()}”.</p>}
            {groups.map((group) => (
              <div key={group.label}>
                <p className="px-2 py-1 text-xs tracking-label text-faint uppercase">{group.label}</p>
                {group.items.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    // Keeps the input's blur from closing the list before the click lands.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      item.pick()
                      setText("")
                    }}
                    className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-muted"
                  >
                    {item.label}
                    <span className="ml-auto text-xs text-muted-foreground">{item.hint}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <Button variant="ghost" size="icon" className="ml-auto" aria-label="Notifications" onClick={onNotifications}>
        <BellIcon />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Account" />}>
          <UserIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={theme} onValueChange={(value) => onTheme(value as Theme)}>
              <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="auto">Match the system</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<a href="/settings/" />}>Preferences</DropdownMenuItem>
          <DropdownMenuItem render={<a href="/" />}>Back to Fabric</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
