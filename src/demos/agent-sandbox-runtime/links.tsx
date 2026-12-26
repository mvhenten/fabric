import { ItemLink } from "../item-link"

export const HostLink = ({ id }: { id: string }) => <ItemLink to={{ section: "hosts", host: id }}>{id}</ItemLink>

// A repository and a persona have no page here, so each links to its boxes.
export const BoxesLink = ({ of }: { of: string }) => <ItemLink to={{ section: "boxes", q: of }}>{of}</ItemLink>
