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

import { PageHeader } from "@/components/shell/PageHeader"
import { type PrimaryAction, PrimaryActionButton } from "@/components/shell/PrimaryAction"
import { TabBar } from "@/components/shell/TabBar"
import { Badge } from "@/components/ui/badge"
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
import { type Facet, SAMPLE_TASKS, type Task, type TaskQuery, matches, queryTasks } from "./data"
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

// The link holds the view, the search, filters, sort, page and the selected task;
// never an open edit.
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

  const newTask: PrimaryAction = { label: "New task", icon: PlusIcon, onClick: () => setCreating(true) }
  const views = { tasks: result.found, selectedId, onOpen: open, onChange: setTasks }

  return (
    <TooltipProvider delay={300}>
      <div className="not-content @container relative flex h-full overflow-hidden wash text-[14px] leading-normal text-foreground">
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
                          "flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
                          collapsed && "justify-center px-0"
                        )}
                      />
                    }
                  >
                    <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
                    {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    {current ? item.label : `${item.label} isn't available yet`}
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
            action={newTask}
            theme={theme}
            onTheme={setTheme}
            onNotifications={() => setPanel({ kind: "notifications" })}
          />

          <main className="flex min-h-0 flex-1 flex-col px-4 pt-3 pb-24 @3xl:px-8 @3xl:pb-6">
            {/* The title bar: the title with its trail, the views, and a smaller copy of
                the top bar's action beside the menu of advanced actions. */}
            <PageHeader
              title="Website relaunch"
              trail={[{ label: "Projects" }]}
              views={
                <Tabs value={view} onValueChange={(next) => setView(next as View)}>
                  <TabsList>
                    {Object.entries(VIEWS).map(([value, label]) => (
                      <TabsTrigger key={value} value={value}>
                        {label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              }
            >
              <Button size="sm" variant="secondary" className="hidden @3xl:inline-flex" onClick={newTask.onClick}>
                <PlusIcon /> New task
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More project actions" />}>
                  <MoreHorizontalIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem>Rename the project</DropdownMenuItem>
                  <DropdownMenuItem>Export as CSV</DropdownMenuItem>
                  <DropdownMenuItem>Archive the project</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </PageHeader>

            {/* The filter sidebar starts level with the view header and runs as tall as
                the view; on narrow screens it takes the view's place. */}
            <div
              className={cn(
                "mt-5 grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-x-6 gap-y-3",
                filtersOpen && "@5xl:grid-cols-[13rem_minmax(0,1fr)]"
              )}
            >
              {/* The view header: the count, this view's search and the filters, which
                  hold across all four views. */}
              <div className="flex flex-wrap items-center gap-2 @5xl:col-start-[-2]">
                <span className="text-sm text-muted-foreground">{result.total} tasks</span>
                <div className="relative min-w-0 max-w-64 flex-1">
                  <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    aria-label="Search tasks"
                    placeholder="Search tasks"
                    className="pl-9"
                    value={query.search}
                    onChange={(event) => patchQuery({ search: event.target.value })}
                  />
                </div>
                <Button variant="secondary" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
                  {filtersOpen ? <PanelLeftCloseIcon /> : <SlidersHorizontalIcon />} Filters
                </Button>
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
                    Clear the search and filters
                  </Button>
                )}
              </div>

              {filtersOpen && (
                <aside
                  aria-label="Filters"
                  className="row-start-2 grid content-start gap-5 overflow-y-auto rounded-lg bg-muted/50 p-4 @5xl:col-start-1 @5xl:row-span-2 @5xl:row-start-1"
                >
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
                className={cn("row-start-2 flex min-h-0 min-w-0 flex-col @5xl:col-start-[-2]", filtersOpen && "hidden @5xl:flex")}
              >
                {result.total === 0 ? (
                  <Empty className="rounded-lg border border-dashed">
                    <EmptyHeader>
                      <EmptyTitle>No tasks match</EmptyTitle>
                      <EmptyDescription>Try other words, or clear the filters.</EmptyDescription>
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
        <TabBar
          className="@3xl:hidden"
          tabs={[...SECTIONS.slice(0, 4), { label: "More", icon: MoreHorizontalIcon }].map((item) => ({
            ...item,
            current: item.label === "Projects",
            disabled: item.label !== "Projects",
          }))}
          action={newTask}
        />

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

// The top bar: the app-wide search, the primary action, notifications and the account
// menu. This sample app has no other projects or people to search.
function TopBar({
  action,
  theme,
  onTheme,
  onNotifications,
}: {
  action: PrimaryAction
  theme: Theme
  onTheme: (theme: Theme) => void
  onNotifications: () => void
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-4 @3xl:px-8">
      <div className="relative max-w-md flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search everything"
          placeholder="Search everything"
          className="pl-9"
        />
      </div>
      <PrimaryActionButton action={action} className="ml-auto hidden @3xl:inline-flex" />
      <Button variant="ghost" size="icon" className="ml-auto @3xl:ml-0" aria-label="Notifications" onClick={onNotifications}>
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
          <DropdownMenuItem render={<a href="/settings/" />}>Preferences</DropdownMenuItem>
          <DropdownMenuItem render={<a href="/" />}>Back to Fabric</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
