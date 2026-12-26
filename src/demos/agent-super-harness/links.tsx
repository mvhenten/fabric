import type { ReactNode } from "react"

import { ItemLink } from "../item-link"
import { type Crew, PERSONAS } from "./data"
import { useHarness } from "./parts"

// A deleted session has nothing to open, so its title stays plain text.
export function SessionLink({ id, children }: { id: string; children: ReactNode }) {
  const { sessions } = useHarness()
  return sessions.some((s) => s.id === id) ? <ItemLink to={{ session: id }}>{children}</ItemLink> : children
}

export const CrewLink = ({ crew }: { crew: Crew }) => (
  <ItemLink to={{ section: "crews", crew: crew.id }}>{crew.name}</ItemLink>
)

// A repository has no page here, so it links to its sessions.
export const RepositoryLink = ({ repo }: { repo: string }) => <ItemLink to={{ q: repo }}>{repo}</ItemLink>

// A persona opens in the right-hand panel, over the page the user is on.
export function PersonaLink({ persona }: { persona: keyof typeof PERSONAS }) {
  const { link } = useHarness()
  return <ItemLink to={{ ...Object.fromEntries(link), persona }}>{persona}</ItemLink>
}
