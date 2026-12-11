// Made-up data for the samples, and a pretend server that searches, filters, sorts and
// pages it, the way a real API does (rule 2).
export type Project = {
  id: number
  name: string
  owner: string
  status: "Open" | "Blocked" | "Done"
  team: string
  budget: number
  started: string
  region: string
}

const OWNERS = ["Ada", "Grace", "Alan", "Edsger", "Barbara", "Ken", "Margaret"]
const TEAMS = ["Platform", "Design", "Data", "Mobile"]
const REGIONS = ["Europe", "Americas", "Asia"]
const STATUSES = ["Open", "Blocked", "Done"] as const
const WORDS = ["Billing", "Search", "Onboarding", "Reports", "Inbox", "Checkout", "Profiles", "Sync", "Exports"]

export const PROJECTS: Project[] = Array.from({ length: 57 }, (_, i) => ({
  id: i + 1,
  name: `${WORDS[i % WORDS.length]} ${["revamp", "cleanup", "launch", "audit"][i % 4]}`,
  owner: OWNERS[i % OWNERS.length],
  status: STATUSES[(i * 7) % 3],
  team: TEAMS[i % TEAMS.length],
  budget: 5000 + ((i * 1733) % 40000),
  started: new Date(2026, i % 12, (i % 27) + 1).toISOString().slice(0, 10),
  region: REGIONS[i % REGIONS.length],
}))

export type ProjectQuery = {
  search: string
  status: string[]
  team: string[]
  sort: { id: string; desc: boolean } | null
  page: number
  pageSize: number
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchProjects(query: ProjectQuery) {
  await wait(250)
  const matches = PROJECTS.filter(
    (p) =>
      p.name.toLowerCase().includes(query.search.toLowerCase()) &&
      (query.status.length === 0 || query.status.includes(p.status)) &&
      (query.team.length === 0 || query.team.includes(p.team))
  )
  const { sort } = query
  if (sort) {
    const key = sort.id as keyof Project
    matches.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (sort.desc ? -1 : 1))
  }
  const facets = (key: "status" | "team") =>
    Object.fromEntries(
      [...new Set(PROJECTS.map((p) => p[key]))].map((value) => [
        value,
        PROJECTS.filter((p) => p[key] === value && p.name.toLowerCase().includes(query.search.toLowerCase())).length,
      ])
    )
  return {
    rows: matches.slice(query.page * query.pageSize, (query.page + 1) * query.pageSize),
    total: matches.length,
    facets: { status: facets("status"), team: facets("team") },
  }
}
