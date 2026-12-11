// A stand-in for your API client. Replace fetchProjects with a real call; the pages
// only ever reach data through TanStack Query.
export type Project = { id: number; name: string; owner: string; status: "Open" | "Blocked" | "Done" }

const PROJECTS: Project[] = [
  { id: 1, name: "Billing revamp", owner: "Ada", status: "Open" },
  { id: 2, name: "Search cleanup", owner: "Grace", status: "Blocked" },
  { id: 3, name: "Inbox launch", owner: "Ken", status: "Done" },
  { id: 4, name: "Onboarding audit", owner: "Barbara", status: "Open" },
]

export async function fetchProjects(search: string): Promise<Project[]> {
  await new Promise((resolve) => setTimeout(resolve, 150))
  return PROJECTS.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
}
