import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, PanelLeftCloseIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "cn"

import { navigate } from "../agent-sandbox-runtime/parts"
import { Gallery } from "../gallery"
import { describe, money } from "./bot"
import { type Brief, type Facet, type Home, type HomeQuery, checks, fetchHomes, gallery, met, photoUrl, total, useVotes } from "./data"
import { BudgetPill, Score, VoteButtons, drive, SiteLink } from "./parts"

const FACETS: Array<{ facet: Facet; label: string }> = [
  { facet: "site", label: "Site" },
  { facet: "region", label: "Region" },
  { facet: "budget", label: "Price" },
]

const SORTS: Record<string, string> = {
  match: "Best match",
  price: "Price",
  votes: "Group votes",
  drive: "Drive time",
  sleeps: "Sleeps",
  name: "Name",
}
// The direction each sort starts in: the most useful home first.
const STARTS_HIGH = ["match", "votes", "sleeps"]

const COLUMNS: Array<{ id: string; label: string }> = [
  { id: "name", label: "Home" },
  { id: "site", label: "Site" },
  { id: "region", label: "Region" },
  { id: "price", label: "Price" },
  { id: "sleeps", label: "Sleeps" },
  { id: "drive", label: "Drive" },
  { id: "match", label: "Wishes" },
  { id: "votes", label: "Votes" },
]

const PAGE_SIZE = 12

// The Cards layout with a switch to a table of the same homes. The filter panel and the
// sort hold across both views, and the link holds all of it with the open home.
export function Homes({ params, brief, onPlan }: { params: URLSearchParams; brief: Brief; onPlan: () => void }) {
  const [filtersOpen, setFiltersOpen] = useState(() => window.matchMedia("(min-width: 80rem)").matches)
  const votes = useVotes()
  const view = params.get("view") === "table" ? "table" : "cards"
  const sort = params.get("sort") ?? "match"
  const desc = params.get("dir") ? params.get("dir") === "desc" : STARTS_HIGH.includes(sort)
  const page = Number(params.get("page") ?? 0)
  const query: HomeQuery = {
    brief,
    search: params.get("q") ?? "",
    site: params.getAll("site"),
    region: params.getAll("region"),
    budget: params.getAll("budget"),
    sort,
    desc,
    page,
    pageSize: PAGE_SIZE,
  }
  // The votes are part of the key, so the Group votes sort follows a new vote.
  const result = useQuery({ queryKey: ["homes", query, votes], queryFn: () => fetchHomes(query), placeholderData: keepPreviousData })
  const pages = Math.max(1, Math.ceil((result.data?.total ?? 0) / PAGE_SIZE))

  const toggle = (facet: Facet, value: string) => {
    const values = params.getAll(facet)
    navigate({ [facet]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value], page: null })
  }
  const sortBy = (id: string, dir?: "asc" | "desc") => navigate({ sort: id === "match" && !dir ? null : id, dir: dir ?? null, page: null })
  const active = FACETS.flatMap(({ facet }) => params.getAll(facet).map((value) => ({ facet, value })))
  const clear = () => navigate({ q: null, site: null, region: null, budget: null, page: null })
  const open = (id: string) => navigate({ home: id }, true)
  const selected = params.get("home")

  return (
    <div
      className={cn(
        "grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-x-6 gap-y-3",
        filtersOpen && "@5xl:grid-cols-[13rem_minmax(0,1fr)]"
      )}
    >
      {/* The view header: the count and the search in one line, the filters, the sort and the views. */}
      <div className="flex flex-wrap items-center gap-2 @5xl:col-start-[-2]">
        <div className="mr-auto grid min-w-0">
          <h1 className="text-base font-title">
            {result.data ? `${result.data.total} ${result.data.total === 1 ? "home" : "homes"}` : "Homes"}
          </h1>
          <button type="button" className="truncate text-left text-xs text-muted-foreground hover:underline" onClick={onPlan}>
            {describe.dates(brief)} · {describe.group(brief)} · {describe.region(brief)}
          </button>
        </div>
        <Button variant="secondary" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
          {filtersOpen ? <PanelLeftCloseIcon /> : <SlidersHorizontalIcon />} Filters
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" />}>
            <ArrowUpDownIcon /> {SORTS[sort] ?? COLUMNS.find((c) => c.id === sort)?.label}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuRadioGroup value={sort} onValueChange={(value) => sortBy(value as string)}>
              {Object.entries(SORTS).map(([id, label]) => (
                <DropdownMenuRadioItem key={id} value={id}>
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tabs value={view} onValueChange={(next) => navigate({ view: next === "table" ? "table" : null })}>
          <TabsList>
            <TabsTrigger value="cards">Cards</TabsTrigger>
            <TabsTrigger value="table">Table</TabsTrigger>
          </TabsList>
        </Tabs>
        {(active.length > 0 || query.search) && (
          <div className="flex w-full flex-wrap items-center gap-2">
            {query.search && (
              <Badge
                variant="secondary"
                render={<button type="button" aria-label="Clear the search" onClick={() => navigate({ q: null, page: null })} />}
              >
                “{query.search}” <XIcon />
              </Badge>
            )}
            {active.map(({ facet, value }) => (
              <Badge
                key={facet + value}
                variant="secondary"
                render={<button type="button" aria-label={`Remove the filter ${value}`} onClick={() => toggle(facet, value)} />}
              >
                {value} <XIcon />
              </Badge>
            ))}
            <Button variant="link" size="sm" onClick={clear}>
              Clear the search and filters
            </Button>
          </div>
        )}
      </div>

      {/* The filter panel starts level with the view header; on narrow screens it takes the view's place. */}
      {filtersOpen && (
        <aside
          aria-label="Filters"
          className="row-start-2 grid content-start gap-5 overflow-y-auto rounded-lg bg-muted/50 p-4 @5xl:col-start-1 @5xl:row-span-2 @5xl:row-start-1"
        >
          {FACETS.map(({ facet, label }) => (
            <fieldset key={facet} className="grid gap-2">
              <legend className="mb-1 text-xs tracking-label text-faint uppercase">{label}</legend>
              {result.data
                ? result.data.facets[facet].map(({ value, count }) => (
                    <Label key={value} className="flex items-center gap-2 font-body">
                      <Checkbox checked={params.getAll(facet).includes(value)} onCheckedChange={() => toggle(facet, value)} />
                      <span className={cn(count === 0 && "text-faint")}>{value}</span>
                      <span className="text-faint tabular-nums">({count})</span>
                    </Label>
                  ))
                : Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-5" />)}
            </fieldset>
          ))}
          <Button variant="secondary" className="@5xl:hidden" onClick={() => setFiltersOpen(false)}>
            Show {result.data?.total ?? ""} homes
          </Button>
        </aside>
      )}

      <section
        aria-label={view === "table" ? "Table" : "Cards"}
        className={cn("row-start-2 grid min-w-0 content-start gap-4 @5xl:col-start-[-2]", filtersOpen && "hidden @5xl:grid")}
      >
        {result.data?.total === 0 ? (
          <Empty className="rounded-lg border border-dashed">
            <EmptyHeader>
              <EmptyTitle>No homes match</EmptyTitle>
              <EmptyDescription>Try other words, clear the filters, or ask the bot for a wider search.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="secondary" onClick={clear}>
                Clear the search and filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : view === "cards" ? (
          <ul className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @6xl:grid-cols-3 @[100rem]:grid-cols-4">
            {result.data
              ? result.data.rows.map((home) => (
                  <li key={home.id}>
                    <HomeCard home={home} brief={brief} selected={home.id === selected} onOpen={() => open(home.id)} />
                  </li>
                ))
              : Array.from({ length: 6 }, (_, i) => (
                  <li key={i}>
                    <Skeleton className="aspect-[4/5] rounded-lg" />
                  </li>
                ))}
          </ul>
        ) : (
          <div className="overflow-auto rounded-lg border bg-card">
            <table className="w-full min-w-[860px] text-sm">
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  {COLUMNS.map((column) => {
                    const sorted = column.id === sort ? (desc ? "descending" : "ascending") : undefined
                    return (
                      <TableHead key={column.id} aria-sort={sorted}>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1"
                          onClick={() => sortBy(column.id, sorted === "descending" ? "asc" : sorted === "ascending" ? "desc" : STARTS_HIGH.includes(column.id) ? "desc" : "asc")}
                        >
                          {column.label}
                          {sorted === "ascending" && <ArrowUpIcon className="size-3.5" />}
                          {sorted === "descending" && <ArrowDownIcon className="size-3.5" />}
                        </button>
                      </TableHead>
                    )
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.data
                  ? result.data.rows.map((home) => (
                      <TableRow
                        key={home.id}
                        className="cursor-pointer"
                        data-state={home.id === selected ? "selected" : undefined}
                        onClick={() => open(home.id)}
                      >
                        <TableCell>
                          {/* The row is clickable; the name is also a real button for keyboards. */}
                          <button
                            type="button"
                            className="flex items-center gap-3 text-left hover:underline"
                            onClick={(event) => {
                              event.stopPropagation()
                              open(home.id)
                            }}
                          >
                            <img src={photoUrl(home.photos[0])} alt="" className="aspect-[3/2] w-12 rounded-md object-cover" />
                            {home.name}
                          </button>
                        </TableCell>
                        <TableCell>
                          <SiteLink site={home.site} />
                        </TableCell>
                        <TableCell>{home.region}</TableCell>
                        <TableCell className="tabular-nums">{money(total(home, brief))}</TableCell>
                        <TableCell className="tabular-nums">{home.sleeps}</TableCell>
                        <TableCell className="tabular-nums">{drive(home.drive)}</TableCell>
                        <TableCell className="tabular-nums">
                          {met(home, brief)} of {checks(home, brief).length}
                        </TableCell>
                        <TableCell>
                          <Score id={home.id} />
                        </TableCell>
                      </TableRow>
                    ))
                  : Array.from({ length: 8 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={COLUMNS.length}>
                          <Skeleton className="h-5" />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </table>
          </div>
        )}
        {result.data && result.data.total > PAGE_SIZE && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Page {page + 1} of {pages}
            </span>
            <Button variant="secondary" size="sm" className="ml-auto" disabled={page === 0} onClick={() => navigate({ page: page > 1 ? String(page - 1) : null })}>
              Previous
            </Button>
            <Button variant="secondary" size="sm" disabled={page + 1 >= pages} onClick={() => navigate({ page: String(page + 1) })}>
              Next
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}

// One home as a card. Every card shows the same fields in the same place. The whole card
// opens the home; the picture and the vote buttons sit above that, so the picture opens
// the full-screen gallery and the buttons vote without opening the home.
function HomeCard({ home, brief, selected, onOpen }: { home: Home; brief: Brief; selected: boolean; onOpen: () => void }) {
  const wishes = checks(home, brief)
  return (
    <article className={cn("relative grid overflow-hidden rounded-lg bg-card shadow-xs", selected && "ring-2 ring-ring")}>
      <div className="relative">
        <Gallery images={gallery(home)} label={home.name} layout="hero" className="z-10" />
        <span className="pointer-events-none absolute top-2 left-2 z-10 rounded-md bg-card/90 px-2 py-0.5 text-xs">{home.site}</span>
      </div>
      <div className="grid gap-2 p-4">
        <div>
          <h2 className="font-label">
            <button type="button" onClick={onOpen} className="text-left after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:rounded-lg after:focus-visible:ring-2 after:focus-visible:ring-ring">
              {home.name}
            </button>
          </h2>
          <p className="text-xs text-muted-foreground">
            {home.place}, {home.region}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-title tabular-nums">{money(total(home, brief))}</span>
          <BudgetPill home={home} brief={brief} />
        </div>
        <p className="text-xs text-muted-foreground">
          Sleeps {home.sleeps} · {home.bedrooms} bedrooms · {drive(home.drive)} drive · {wishes.filter((c) => c.check === "Met").length} of{" "}
          {wishes.length} wishes
        </p>
        <div className="relative z-10 -mb-1 -ml-2">
          <VoteButtons home={home} compact />
        </div>
      </div>
    </article>
  )
}
