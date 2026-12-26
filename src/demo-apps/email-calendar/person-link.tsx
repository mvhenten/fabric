import { ItemLink } from "../../demos/item-link"
import { mailFrom } from "./data"

// A person has no page here, so their name links to their mail. Someone who never wrote
// has nothing to open, so their name stays plain text.
export function PersonLink({ name }: { name: string }) {
  const message = mailFrom(name)
  if (message === undefined) return name
  return <ItemLink href={`?${new URLSearchParams({ folder: message.folder, q: message.from.email })}`}>{name}</ItemLink>
}
