import { ItemLink } from "../item-link"

// A person has no page here, so their name links to their tasks, in the view the user is on.
export const PersonLink = ({ name, view }: { name: string; view: string }) => (
  <ItemLink href={`?${new URLSearchParams({ view, assignee: name })}`}>{name}</ItemLink>
)
