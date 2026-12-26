import { ItemLink } from "../item-link"

const address = (params: Record<string, string>) => `?${new URLSearchParams(params)}`

export const HostLink = ({ id }: { id: string }) => <ItemLink href={address({ section: "hosts", host: id })}>{id}</ItemLink>

// A repository and a persona have no page here, so each links to its boxes.
export const BoxesLink = ({ of }: { of: string }) => <ItemLink href={address({ section: "boxes", q: of })}>{of}</ItemLink>
