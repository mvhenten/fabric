import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { FolderIcon } from "lucide-react"
import { useState } from "react"

import { RightPanel } from "@/components/right-panel.tsx"
import { Badge } from "@/components/ui/badge"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

import { type Project, fetchProjects } from "../api.ts"

const route = getRouteApi("/projects")

// A short list: fewer than 10 items. The top bar's search filters it through the URL,
// data comes through TanStack Query, and an item opens in the right-hand panel.
export function Projects() {
  const { q = "" } = route.useSearch()
  const [open, setOpen] = useState<Project | null>(null)
  const projects = useQuery({
    queryKey: ["projects", q],
    queryFn: () => fetchProjects(q),
    placeholderData: keepPreviousData,
  })
  return (
    <>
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
