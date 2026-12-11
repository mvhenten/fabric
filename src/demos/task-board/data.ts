import { addDays, startOfDay } from "date-fns"

// Made-up tasks for one project, a website relaunch. Dates sit around today, so the
// Gantt chart and the calendar always show work in progress.
export const STAGES = ["Backlog", "To do", "In progress", "Review", "Done"] as const
export const PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const
export const PEOPLE = ["Amara Okafor", "Bram de Vries", "Chen Wei", "Dana Kowalski", "Elif Demir", "Farid Haddad"] as const

export type Stage = (typeof STAGES)[number]
export type Priority = (typeof PRIORITIES)[number]

export type Task = {
  id: string
  title: string
  description: string
  stage: Stage
  priority: Priority
  assignee: string
  start: Date
  due: Date
  progress: number
}

// Each stage has its own colour on the Gantt chart and the calendar.
export const STAGE_COLORS: Record<Stage, string> = {
  Backlog: "var(--color-chart-4)",
  "To do": "var(--color-chart-1)",
  "In progress": "var(--color-chart-2)",
  Review: "var(--color-chart-5)",
  Done: "var(--color-chart-3)",
}

const SEED: [string, string, Stage, Priority, number, number, number, number][] = [
  // title, description, stage, priority, assignee, start (days from today), length in days, progress
  ["Audit the current site", "List every page, its traffic and whether it moves to the new site.", "Done", "High", 0, -24, 5, 100],
  ["Interview five customers", "Ask how they find pricing and support today.", "Done", "Medium", 4, -22, 7, 100],
  ["Write the content plan", "Decide which pages we keep, merge or drop.", "Done", "High", 3, -16, 4, 100],
  ["Pick the analytics tool", "Compare three tools on privacy and cost.", "Done", "Low", 5, -14, 3, 100],
  ["Draft the sitemap", "Group pages under at most six top-level sections.", "Review", "High", 3, -9, 6, 90],
  ["Design the home page", "Hero, three value blocks and a short customer story.", "In progress", "Urgent", 2, -6, 10, 60],
  ["Design the pricing page", "Three plans side by side, with a yearly toggle.", "In progress", "High", 2, -3, 8, 35],
  ["Build the page templates", "Templates for landing, article and pricing pages.", "In progress", "High", 1, -4, 12, 45],
  ["Set up the content model", "Fields for pages, articles, authors and quotes.", "Review", "Medium", 1, -8, 5, 95],
  ["Write the home page copy", "Short, plain words; one idea per block.", "In progress", "High", 4, -2, 6, 30],
  ["Crop the hero images", "Three crops per image: wide, square and tall.", "To do", "Medium", 2, 2, 3, 0],
  ["Translate the core pages", "Dutch and German first, French after launch.", "To do", "Medium", 4, 6, 10, 0],
  ["Move the blog posts", "Carry over the 40 most-read posts with their links.", "To do", "Low", 0, 4, 8, 0],
  ["Set up redirects", "Map every old address to its new page.", "To do", "Urgent", 1, 9, 4, 0],
  ["Accessibility review", "Check contrast, focus order and screen reader labels.", "Backlog", "High", 5, 12, 5, 0],
  ["Load test the new site", "Three times last year's peak traffic.", "Backlog", "Medium", 1, 15, 3, 0],
  ["Write the launch email", "One email to customers, one to partners.", "Backlog", "Medium", 4, 16, 3, 0],
  ["Plan the launch day", "Who does what, hour by hour, and how we roll back.", "Backlog", "High", 0, 18, 2, 0],
  ["Train the support team", "Walk through the new help pages and the search.", "Backlog", "Low", 5, 19, 2, 0],
  ["Review the cookie banner", "Check it with legal before launch.", "Review", "Medium", 5, -5, 4, 80],
  ["Set up the search", "Index pages and articles; tune the top ten queries.", "To do", "Medium", 1, 5, 6, 0],
  ["Design the footer", "Links, newsletter sign-up and the legal pages.", "Done", "Low", 2, -12, 3, 100],
  ["Choose the type scale", "Six sizes that work on phone and desktop.", "Done", "Medium", 2, -18, 2, 100],
  ["Photograph the team", "One shared day in the studio, natural light.", "In progress", "Low", 3, -1, 4, 20],
  ["Write the case studies", "Three stories with numbers our customers approve.", "To do", "High", 4, 3, 9, 0],
  ["Plan the beta test", "Invite 50 customers a week before launch.", "Backlog", "Medium", 0, 11, 3, 0],
]

const today = startOfDay(new Date())

export const SAMPLE_TASKS: Task[] = SEED.map(([title, description, stage, priority, person, from, days, progress], i) => ({
  id: `task-${i + 1}`,
  title,
  description,
  stage,
  priority,
  assignee: PEOPLE[person],
  start: addDays(today, from),
  due: addDays(today, from + days - 1),
  progress,
}))

// The view's query, the same for all four views; sort and page only apply to the list.
export type Facet = "stage" | "priority" | "assignee"
export type TaskQuery = {
  search: string
  filters: Record<Facet, string[]>
  sort: { id: string; desc: boolean }
  page: number
}

export const PAGE_SIZE = 10

export const matches = (task: Task, query: Pick<TaskQuery, "search" | "filters">) =>
  task.title.toLowerCase().includes(query.search.trim().toLowerCase()) &&
  (Object.keys(query.filters) as Facet[]).every(
    (facet) => query.filters[facet].length === 0 || query.filters[facet].includes(task[facet])
  )

const FACET_VALUES: Record<Facet, readonly string[]> = { stage: STAGES, priority: PRIORITIES, assignee: PEOPLE }

// A pretend server: it filters, counts the facets, sorts and pages, the way a real API
// does (rule 2). Each facet counts the tasks the search and the other facets leave.
export function queryTasks(tasks: Task[], query: TaskQuery) {
  const found = tasks.filter((task) => matches(task, query))
  const facets = Object.fromEntries(
    (Object.keys(FACET_VALUES) as Facet[]).map((facet) => {
      const rest = tasks.filter((task) => matches(task, { ...query, filters: { ...query.filters, [facet]: [] } }))
      return [facet, FACET_VALUES[facet].map((value) => ({ value, count: rest.filter((t) => t[facet] === value).length }))]
    })
  ) as Record<Facet, { value: string; count: number }[]>
  const key = query.sort.id as keyof Task
  const rank = (task: Task) =>
    key === "stage" ? STAGES.indexOf(task.stage) : key === "priority" ? PRIORITIES.indexOf(task.priority) : task[key]
  const sorted = [...found].sort((a, b) => (rank(a) < rank(b) ? -1 : rank(a) > rank(b) ? 1 : 0) * (query.sort.desc ? -1 : 1))
  return {
    found,
    facets,
    rows: sorted.slice(query.page * PAGE_SIZE, (query.page + 1) * PAGE_SIZE),
    total: found.length,
  }
}

export const initials = (name: string) =>
  name
    .split(" ")
    .filter((part) => part[0] === part[0].toUpperCase())
    .map((part) => part[0])
    .join("")
    .slice(0, 2)

export const formatDate = (date: Date) => date.toLocaleDateString(undefined, { day: "numeric", month: "short" })
