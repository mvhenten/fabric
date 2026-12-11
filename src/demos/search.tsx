import { FileTextIcon, FolderIcon, SearchIcon, UserIcon } from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"

const DATA = [
  { type: "Projects", icon: FolderIcon, title: "Billing revamp" },
  { type: "Projects", icon: FolderIcon, title: "Search cleanup" },
  { type: "People", icon: UserIcon, title: "Barbara Liskov" },
  { type: "People", icon: UserIcon, title: "Ada Lovelace" },
  { type: "Documents", icon: FileTextIcon, title: "Billing runbook" },
  { type: "Documents", icon: FileTextIcon, title: "Search ranking notes" },
]

// Search lives in the top bar and finds data, never the app's pages. Results group by
// type, and a result opens its item. There is no Command-K palette.
export default function SearchSample() {
  const [query, setQuery] = useState("b")
  const [opened, setOpened] = useState<string | null>(null)
  const hits = DATA.filter((d) => d.title.toLowerCase().includes(query.toLowerCase()))
  const types = [...new Set(hits.map((h) => h.type))]
  return (
    <div className="grid min-h-[360px] content-start gap-2 p-6">
      <div className="relative max-w-md">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search"
          placeholder="Search projects, people and documents"
          className="pl-9"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {query !== "" && (
        <div className="grid max-w-md gap-3 rounded-lg bg-card p-3 shadow-float">
          {types.length === 0 && <p className="text-sm text-muted-foreground">Nothing matches "{query}".</p>}
          {types.map((type) => (
            <section key={type}>
              <h3 className="px-2 text-xs tracking-label text-faint uppercase">{type}</h3>
              {hits
                .filter((h) => h.type === type)
                .map((hit) => (
                  <button
                    key={hit.title}
                    type="button"
                    onClick={() => setOpened(hit.title)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                  >
                    <hit.icon className="size-4 text-muted-foreground" /> {hit.title}
                  </button>
                ))}
            </section>
          ))}
        </div>
      )}
      {opened && <p className="text-sm text-muted-foreground">Opens {opened}.</p>}
    </div>
  )
}
