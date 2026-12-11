import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { FolderIcon, SearchIcon } from "lucide-react"
import { useState } from "react"

import { PageHeader } from "@/components/page-header.tsx"
import { RightPanel } from "@/components/right-panel.tsx"
import { Badge } from "@/components/ui/badge"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

import { type Project, fetchProjects } from "../api.ts"

const route = getRouteApi("/projects")

// A short list: fewer than 10 items, so it keeps search simple. The search is in the URL,
// data comes through TanStack Query, and an item opens in the right-hand panel.
export function Projects() {
  const { q = "" } = route.useSearch()
  const navigate = route.useNavigate()
  const [open, setOpen] = useState<Project | null>(null)
  const projects = useQuery({
    queryKey: ["projects", q],
    queryFn: () => fetchProjects(q),
    placeholderData: keepPreviousData,
  })
  return (
    <>
      <PageHeader title="Projects" trail={[{ label: "Overview", to: "/" }]} />
      <div className="relative mb-4 max-w-sm">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search projects"
          placeholder="Search projects"
          className="pl-9"
          value={q}
          onChange={(event) => navigate({ search: { q: event.target.value || undefined }, replace: true })}
        />
      </div>
      {projects.isPending ? (
        <div className="grid max-w-2xl gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : projects.data?.length === 0 ? (
        <Empty className="max-w-2xl items-start text-left">
          <EmptyHeader className="items-start text-left">
            <EmptyMedia variant="icon">
              <FolderIcon />
            </EmptyMedia>
            <EmptyTitle>No projects match "{q}"</EmptyTitle>
            <EmptyDescription>Try a shorter search.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid max-w-2xl gap-2">
          {projects.data?.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => setOpen(project)}
                className="flex w-full items-center gap-3 rounded-md bg-card px-4 py-3 text-left shadow-soft hover:shadow-lift"
              >
                {project.name}
                <span className="text-sm text-muted-foreground">{project.owner}</span>
                <Badge variant="secondary" className="ml-auto">
                  {project.status}
                </Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <RightPanel title={open.name} description={`Owned by ${open.owner}`} onClose={() => setOpen(null)}>
          <p className="text-sm text-muted-foreground">Show the project's sections here, each with its own edit button.</p>
        </RightPanel>
      )}
    </>
  )
}
