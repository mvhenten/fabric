import { type UseQueryResult, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  AlertCircleIcon,
  ArchiveIcon,
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckIcon,
  ChevronLeftIcon,
  FolderIcon,
  ChevronRightIcon,
  FlagIcon,
  InboxIcon,
  ListChecksIcon,
  MailIcon,
  MailOpenIcon,
  PencilIcon,
  ReplyIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { Fragment, useState } from "react"

import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types"
import { ThreeColumn } from "@/components/shell/ThreeColumn"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PullToRefresh } from "@/components/ui/pull-to-refresh"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { SwipeableRow } from "@/components/ui/swipeable-row"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useLongPress } from "@/components/ui/use-long-press"
import { SWIPE, useSwipeNavigation } from "@/components/ui/use-swipe-navigation"
import { cn } from "cn"

import {
  type EventData,
  fetchMessage,
  fetchMessages,
  FOLDERS,
  type FolderId,
  type MailFilter,
  type MailQuery,
  type MailSort,
  MailboxUnreachable,
  type Message,
  PAGE_SIZE,
  sendMessage,
  updateMessage,
} from "./data"
import { PersonLink } from "./person-link"
import type { useUrlState } from "./url-state"

type UrlState = ReturnType<typeof useUrlState>
export type Draft = { to: string; subject: string; body: string }

const SORTS: Array<{ value: MailSort; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "sender", label: "Sender A to Z" },
]

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")

// Today's messages show the time, older ones the date, both in the reader's locale.
const shortDate = (date: Date) =>
  date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short" })
const longDate = (date: Date) => date.toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })

// The list the link asks for: the folder, search, filter, sort and page.
const mailQuery = (params: URLSearchParams): MailQuery => ({
  folder: (params.get("folder") ?? "inbox") as FolderId,
  search: params.get("q") ?? "",
  filter: (params.get("filter") ?? "all") as MailFilter,
  sort: (params.get("sort") ?? "newest") as MailSort,
  page: Number(params.get("page") ?? 0),
})

// The three-column mail view: the folders sit in the sidebar, then the message list,
// then the reading pane. A phone shows the list alone and opens a message as its page;
// its folders open in a sheet. On an open message, a swipe moves to the next or
// previous message in the list.
export function MailPage({
  params,
  navigate,
  events,
  onCompose,
  onFolders,
}: UrlState & {
  events: CalendarEvent<EventData>[]
  onCompose: (draft: Draft) => void
  onFolders: () => void
}) {
  const selected = params.get("message")
  const query = mailQuery(params)
  // Keep the previous rows while a new page, search or sort loads, but never across
  // folders: another folder's rows under this folder's name could be archived by mistake.
  const list = useQuery({
    queryKey: ["messages", query] as const,
    queryFn: () => fetchMessages(query),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1].folder === query.folder ? previous : undefined,
  })
  const items = list.data?.items ?? []
  const index = items.findIndex((m) => m.id === selected)
  const neighbour = (by: number) => (index >= 0 ? items[index + by] : undefined)
  return (
    <ThreeColumn
      listTitle="Messages"
      name="mail-list"
      defaultListWidth={384}
      minListWidth={280}
      list={<MessageList key={query.folder} result={list} params={params} navigate={navigate} onCompose={onCompose} onFolders={onFolders} />}
      item={
        selected ? (
          <ReadingPane
            id={selected}
            navigate={navigate}
            events={events}
            onCompose={onCompose}
            next={neighbour(1)}
            previous={neighbour(-1)}
          />
        ) : null
      }
      empty={
        <Empty className="h-full">
          <EmptyHeader>
            <EmptyMedia variant="icon"><MailOpenIcon /></EmptyMedia>
            <EmptyTitle>Select a message</EmptyTitle>
          </EmptyHeader>
        </Empty>
      }
    />
  )
}

// Stable, so React calls it once as the element mounts and not on every render.
const focusOnMount = (el: HTMLElement | null) => el?.focus({ preventScroll: true })

// The list renders MailPage's query, so a swipe on the open message steps through the
// same messages the rows show.
function MessageList({
  result,
  params,
  navigate,
  onCompose,
  onFolders,
}: UrlState & {
  result: UseQueryResult<Awaited<ReturnType<typeof fetchMessages>>>
  onCompose: (draft: Draft) => void
  onFolders: () => void
}) {
  const query = mailQuery(params)
  const folder = query.folder
  const selected = params.get("message")
  const queryClient = useQueryClient()
  // The Select button or a long press on a row starts selection mode; Done ends it.
  const [selecting, setSelecting] = useState(false)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const stopSelecting = () => {
    setPicked(new Set())
    setSelecting(false)
  }
  const toggle = (id: string) => {
    const next = new Set(picked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setPicked(next)
  }
  const update = useMutation({
    mutationFn: ({ ids, patch }: { ids: string[]; patch: Partial<Message> }) => Promise.all(ids.map((id) => updateMessage(id, patch))),
    onSettled: () => queryClient.invalidateQueries(),
  })
  const away = folder === "archive" || folder === "trash"
  const label = FOLDERS.find((f) => f.id === folder)!.label
  const data = result.data
  const filtered = query.search !== "" || query.filter !== "all"
  // Rule 2: a folder with fewer than 10 messages skips the filters, and keeps sorting.
  const small = data !== undefined && !filtered && data.counts.all < 10
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  return (
    <>
      <div className="grid gap-3 px-4 pt-2 pb-3 md:px-6">
        {selecting ? (
          // While rows are selected, the bulk action bar replaces the filter bar.
          // It takes focus as it opens: the Select button that opened it is gone.
          <div
            ref={focusOnMount}
            role="toolbar"
            aria-label="Selected messages"
            tabIndex={-1}
            className="flex flex-wrap items-center gap-2 rounded-md bg-card p-1.5 shadow-soft outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="px-2 text-sm">{picked.size} selected</span>
            <Button variant="ghost" size="sm" onClick={() => setPicked(new Set(data?.items.map((m) => m.id)))}>Select all</Button>
            <Button variant="ghost" size="sm" onClick={() => setPicked(new Set())}>Select none</Button>
            <Button
              variant="secondary"
              size="sm"
              className="ml-auto"
              onClick={() => {
                update.mutate({ ids: [...picked], patch: { folder: away ? "inbox" : "archive" } })
                stopSelecting()
              }}
            >
              {away ? <><InboxIcon /> Move to Inbox</> : <><ArchiveIcon /> Archive</>}
            </Button>
            <Button variant="ghost" size="sm" onClick={stopSelecting}><XIcon /> Done</Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {/* On wider screens the sidebar lists the folders. On a phone this button names the open one. */}
            <Button variant="secondary" size="sm" className="desktop:hidden" aria-label={`Folders, ${label} open`} onClick={onFolders}>
              <FolderIcon /> {label}
            </Button>
            {!small && (
              <Tabs value={query.filter} onValueChange={(value) => navigate({ filter: value === "all" ? null : value, page: null })}>
                <TabsList>
                  {(["all", "unread", "flagged"] as const).map((f) => (
                    <TabsTrigger key={f} value={f}>
                      {{ all: "All", unread: "Unread", flagged: "Flagged" }[f]}
                      {data && <span className="text-faint tabular-nums">{data.counts[f]}</span>}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setSelecting(true)}>
              <ListChecksIcon /> Select
            </Button>
            <Select value={query.sort} onValueChange={(value) => navigate({ sort: value === "newest" ? null : value, page: null })} items={SORTS}>
              <SelectTrigger size="sm" aria-label="Sort"><SelectValue /></SelectTrigger>
              <SelectContent align="end">
                {SORTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1">
        <PullToRefresh onRefresh={() => result.refetch()}>
          <div className="h-full overflow-y-auto px-2 md:px-4" aria-busy={result.isFetching}>
            {update.isError && (
              <Alert variant="destructive" className="mx-2 my-2 w-auto">
                <AlertCircleIcon />
                <AlertTitle>Can't change those messages</AlertTitle>
                <AlertDescription>
                  <p>{update.error.message}</p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => update.mutate(update.variables!)}>Try again</Button>
                    <Button size="sm" variant="ghost" onClick={() => update.reset()}>Dismiss</Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}
            {result.isError ? (
              <Alert variant="destructive" className="mx-2 my-2 w-auto">
                <AlertCircleIcon />
                <AlertTitle>{result.error instanceof MailboxUnreachable ? `Can't open ${label}` : "Can't load messages"}</AlertTitle>
                <AlertDescription>
                  <p>{result.error.message} The shared mailbox may be busy; trying again usually works.</p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => result.refetch()} disabled={result.isFetching}>
                      {result.isFetching && <Spinner />} Try again
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => navigate({ folder: null, message: null })}>Go to Inbox</Button>
                  </div>
                </AlertDescription>
              </Alert>
            ) : data === undefined ? (
              <ul className="grid gap-1" aria-label="Loading messages">
                {Array.from({ length: 8 }, (_, i) => (
                  <li key={i} className="grid gap-2 rounded-md px-3 py-3">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-3.5 w-4/5" />
                    <Skeleton className="h-3 w-full" />
                  </li>
                ))}
              </ul>
            ) : data.items.length === 0 ? (
              <Empty className="py-16">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><InboxIcon /></EmptyMedia>
                  <EmptyTitle>{filtered ? "No messages match" : `${label} is empty`}</EmptyTitle>
                  {filtered && (
                    <EmptyDescription>Try other words, or show every message in this folder.</EmptyDescription>
                  )}
                </EmptyHeader>
                <EmptyContent>
                  {filtered ? (
                    <Button variant="secondary" onClick={() => navigate({ q: null, filter: null, page: null })}>Clear search and filters</Button>
                  ) : (
                    <Button variant="secondary" onClick={() => onCompose({ to: "", subject: "", body: "" })}>Write a message</Button>
                  )}
                </EmptyContent>
              </Empty>
            ) : (
              <ul className={cn("grid gap-0.5 pb-3 transition-opacity", result.isPlaceholderData && "opacity-60")}>
                {data.items.map((m) => (
                  <li key={m.id}>
                    <MessageRow
                      message={m}
                      folder={folder}
                      current={m.id === selected}
                      selecting={selecting}
                      checked={picked.has(m.id)}
                      onSelect={() => (selecting ? toggle(m.id) : navigate({ message: m.id }))}
                      onLongPress={() => {
                        setSelecting(true)
                        toggle(m.id)
                      }}
                      onUpdate={(patch) => update.mutate({ ids: [m.id], patch })}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </PullToRefresh>
      </div>

      {data && data.total > PAGE_SIZE && (
        <nav aria-label="Pages" className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground md:px-6">
          <span className="tabular-nums">
            {query.page * PAGE_SIZE + 1} to {Math.min((query.page + 1) * PAGE_SIZE, data.total)} of {data.total}
          </span>
          <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="Previous page" disabled={query.page === 0} onClick={() => navigate({ page: query.page - 1 })}>
            <ChevronLeftIcon />
          </Button>
          <span className="tabular-nums">Page {query.page + 1} of {pages}</span>
          <Button variant="ghost" size="icon-sm" aria-label="Next page" disabled={query.page + 1 >= pages} onClick={() => navigate({ page: query.page + 1 })}>
            <ChevronRightIcon />
          </Button>
        </nav>
      )}
    </>
  )
}

// A row holds only a few fields: who, when, the subject and a line of the body. A swipe
// right marks it read or unread, a swipe left archives it, and a long press selects it.
function MessageRow({
  message: m,
  folder,
  current,
  selecting,
  checked,
  onSelect,
  onLongPress,
  onUpdate,
}: {
  message: Message
  folder: FolderId
  current: boolean
  selecting: boolean
  checked: boolean
  onSelect: () => void
  onLongPress: () => void
  onUpdate: (patch: Partial<Message>) => void
}) {
  const { longPressProps } = useLongPress({ onLongPress, disabled: selecting })
  const who = folder === "sent" || folder === "drafts" ? `To ${m.to.map((p) => p.name).join(", ")}` : m.from.name
  const away = folder === "archive" || folder === "trash"
  return (
    <SwipeableRow
      leading={
        selecting
          ? undefined
          : m.unread
          ? { label: "Mark read", icon: MailOpenIcon, onAct: () => onUpdate({ unread: false }) }
          : { label: "Mark unread", icon: MailIcon, onAct: () => onUpdate({ unread: true }) }
      }
      trailing={
        selecting
          ? undefined
          : away
          ? { label: "Move to Inbox", icon: InboxIcon, onAct: () => onUpdate({ folder: "inbox" }) }
          : { label: "Archive", icon: ArchiveIcon, onAct: () => onUpdate({ folder: "archive" }) }
      }
    >
      <button
        type="button"
        {...longPressProps}
        aria-current={current ? "true" : undefined}
        aria-pressed={selecting ? checked : undefined}
        onClick={onSelect}
        className="flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left select-none hover:bg-card/70 aria-[current=true]:bg-card aria-[current=true]:shadow-soft aria-pressed:bg-card"
      >
        {selecting && (
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input",
              checked && "border-primary bg-primary text-primary-foreground"
            )}
          >
            {checked && <CheckIcon className="size-3" />}
          </span>
        )}
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex items-center gap-2">
            {m.unread && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
            <span className={cn("min-w-0 flex-1 truncate text-sm", m.unread && "font-semibold")}>{who}</span>
            {m.flagged && <FlagIcon className="size-3.5 shrink-0 text-warning" aria-label="Flagged" />}
            <span className="shrink-0 text-xs text-faint tabular-nums">{shortDate(m.received)}</span>
          </span>
          <span className={cn("truncate text-sm", m.unread ? "font-medium" : "text-foreground/90")}>{m.subject}</span>
          <span className="truncate text-xs text-muted-foreground">{m.body.join(" ")}</span>
        </span>
      </button>
    </SwipeableRow>
  )
}

// The top bar's search in mail: it searches the open folder.
export function MailSearch({ params, navigate, className }: UrlState & { className?: string }) {
  const folder = (params.get("folder") ?? "inbox") as FolderId
  const label = FOLDERS.find((f) => f.id === folder)!.label
  return (
    <div className={cn("relative", className)}>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={`Search ${label}`}
        placeholder={`Search ${label.toLowerCase()}`}
        className="pl-9"
        value={params.get("q") ?? ""}
        onChange={(e) => navigate({ q: e.target.value, page: null }, { replace: true })}
      />
    </div>
  )
}

// On a phone the open message follows a sideways finger, with the next or previous one
// beside it. A swipe replaces the message in the history, so Back leaves for the list.
function ReadingPane({ next, previous, ...open }: OpenMessageProps & { next?: Message; previous?: Message }) {
  const show = (message?: Message) => message && (() => open.navigate({ message: message.id }, { replace: true }))
  const swipe = useSwipeNavigation({ item: open.id, onNext: show(next), onPrevious: show(previous) })
  const comingIn = swipe.side === "next" ? next : previous
  const fromRight = (swipe.side === "next") === (SWIPE.next === "left")
  return (
    <div {...swipe.bind()} className="min-h-full overflow-x-clip">
      <div ref={swipe.moves} className="relative">
        {swipe.side && (
          <div
            aria-hidden="true"
            className={cn("absolute top-0 grid w-full gap-2 p-4", fromRight ? "left-full" : "right-full")}
            style={{ [fromRight ? "marginLeft" : "marginRight"]: SWIPE.gap }}
          >
            <p className="text-xl font-title">{comingIn?.subject ?? "No more messages"}</p>
            <p className="text-sm text-muted-foreground">{comingIn?.from.name}</p>
          </div>
        )}
        <OpenMessage {...open} />
      </div>
    </div>
  )
}

type OpenMessageProps = {
  id: string
  navigate: UrlState["navigate"]
  events: CalendarEvent<EventData>[]
  onCompose: (draft: Draft) => void
}

function OpenMessage({ id, navigate, events, onCompose }: OpenMessageProps) {
  const queryClient = useQueryClient()
  const message = useQuery({ queryKey: ["message", id], queryFn: () => fetchMessage(id) })
  const update = useMutation({
    mutationFn: (patch: Partial<Message>) => updateMessage(id, patch),
    onSettled: () => queryClient.invalidateQueries(),
  })
  // Opening an unread message marks it read, once.
  const [markedRead, setMarkedRead] = useState<string | null>(null)
  if (message.data?.unread && markedRead !== id) {
    setMarkedRead(id)
    update.mutate({ unread: false })
  }

  if (message.isError) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Can't open this message</AlertTitle>
          <AlertDescription>
            <Button size="sm" variant="secondary" className="mt-2" onClick={() => navigate({ message: null })}>Back to the list</Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }
  if (message.data === undefined) {
    return (
      <div className="grid max-w-3xl gap-4 p-6 md:p-8">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-24 w-full" />
      </div>
    )
  }

  const m = message.data
  const invite = events.find((e) => e.id === m.eventId)
  const move = (folder: FolderId) => {
    update.mutate({ folder })
    navigate({ message: null })
  }
  const reply = () =>
    onCompose({
      to: m.from.email,
      subject: m.subject.startsWith("Re: ") ? m.subject : `Re: ${m.subject}`,
      body: `\n\nOn ${longDate(m.received)}, ${m.from.name} wrote:\n> ${m.body.join("\n> ")}`,
    })

  return (
    <article aria-label={m.subject} className="grid max-w-3xl gap-5 p-4 md:p-8">
      <div className="flex flex-wrap items-center gap-1">
        <Button variant="ghost" size="sm" className="desktop:hidden" onClick={() => navigate({ message: null })}>
          <ArrowLeftIcon /> Messages
        </Button>
        {m.folder === "drafts" ? (
          <Button onClick={() => onCompose({ to: m.to.map((p) => p.email).join(", "), subject: m.subject, body: m.body.join("\n\n") })}>
            <PencilIcon /> Edit draft
          </Button>
        ) : (
          <Button onClick={reply}><ReplyIcon /> Reply</Button>
        )}
        {m.folder === "trash" || m.folder === "archive" ? (
          <Button variant="secondary" onClick={() => move("inbox")}><InboxIcon /> Move to Inbox</Button>
        ) : (
          <Button variant="secondary" onClick={() => move("archive")}><ArchiveIcon /> Archive</Button>
        )}
        <Button variant="secondary" aria-pressed={m.flagged} onClick={() => update.mutate({ flagged: !m.flagged })}>
          <FlagIcon className={cn(m.flagged && "fill-current text-warning")} /> {m.flagged ? "Flagged" : "Flag"}
        </Button>
        <Button variant="ghost" onClick={() => { update.mutate({ unread: true }); navigate({ message: null }) }}>
          <MailOpenIcon /> Mark unread
        </Button>
        {/* Moving to Trash can be undone with "Move to Inbox", so it needs no confirmation. */}
        {m.folder !== "trash" && (
          <Button variant="ghost" onClick={() => move("trash")}><Trash2Icon /> Move to Trash</Button>
        )}
      </div>

      <header className="grid gap-4">
        <h2 className="text-xl font-title">{m.subject}</h2>
        <div className="flex items-center gap-3">
          <Avatar><AvatarFallback>{initials(m.from.name)}</AvatarFallback></Avatar>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium">
              <PersonLink name={m.from.name} /> <span className="font-normal text-muted-foreground">&lt;{m.from.email}&gt;</span>
            </p>
            <p className="text-muted-foreground">
              To{" "}
              {m.to.map((p, i) => (
                <Fragment key={p.email}>
                  {i > 0 && ", "}
                  <PersonLink name={p.name} />
                </Fragment>
              ))}
            </p>
          </div>
          <time className="hidden shrink-0 text-xs text-faint sm:block" dateTime={m.received.toISOString()}>{longDate(m.received)}</time>
        </div>
      </header>

      {invite && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border p-4" style={{ "--c": invite.color } as React.CSSProperties}>
          <span className="flex size-9 items-center justify-center rounded-md tint"><CalendarDaysIcon className="size-4" /></span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium">{invite.title}</p>
            <p className="text-muted-foreground">
              {invite.start.toLocaleString(undefined, { weekday: "long", hour: "2-digit", minute: "2-digit" })}
              {invite.data?.location && ` · ${invite.data.location}`}
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate({ section: "calendar", folder: null, message: null, q: null, filter: null, sort: null, page: null, event: invite.id })}
          >
            Open in calendar
          </Button>
        </div>
      )}

      <div className="grid gap-4 pt-4 text-[15px] leading-relaxed">
        {m.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </div>
    </article>
  )
}

// Writing a message happens in the right-hand panel. The draft lives with the app, so
// closing the panel never throws it away.
export function ComposePanel({ draft, onChange, onSent }: { draft: Draft; onChange: (draft: Draft) => void; onSent: () => void }) {
  const queryClient = useQueryClient()
  const [submitted, setSubmitted] = useState(false)
  const send = useMutation({
    mutationFn: () => sendMessage(draft),
    onSuccess: () => {
      queryClient.invalidateQueries()
      onSent()
    },
  })
  const toError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.to.trim())
    ? "Enter one email address, for example noor@northwind.example."
    : null
  const subjectError = draft.subject.trim() === "" ? "Add a subject, for example “Delivery on Tuesday”." : null
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!toError && !subjectError) send.mutate()
  }

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      {send.isError && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Your message wasn't sent</AlertTitle>
          <AlertDescription>
            <p>{send.error.message} Your draft is kept. Check the address, or try again.</p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="secondary" type="button" onClick={() => send.mutate()}>Try again</Button>
              <Button size="sm" variant="ghost" type="button" onClick={() => send.reset()}>Dismiss</Button>
            </div>
          </AlertDescription>
        </Alert>
      )}
      <fieldset className="grid gap-4" disabled={send.isPending}>
        <Field data-invalid={submitted && toError !== null}>
          <FieldLabel htmlFor="compose-to">To</FieldLabel>
          <Input
            id="compose-to"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={draft.to}
            aria-invalid={submitted && toError !== null}
            onChange={(e) => onChange({ ...draft, to: e.target.value })}
          />
          {submitted && toError ? (
            <FieldError>{toError}</FieldError>
          ) : (
            <FieldDescription>One email address.</FieldDescription>
          )}
        </Field>
        <Field data-invalid={submitted && subjectError !== null}>
          <FieldLabel htmlFor="compose-subject">Subject</FieldLabel>
          <Input
            id="compose-subject"
            value={draft.subject}
            aria-invalid={submitted && subjectError !== null}
            onChange={(e) => onChange({ ...draft, subject: e.target.value })}
          />
          {submitted && subjectError && <FieldError>{subjectError}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="compose-body">Message</FieldLabel>
          <Textarea
            id="compose-body"
            className="min-h-64"
            value={draft.body}
            onChange={(e) => onChange({ ...draft, body: e.target.value })}
          />
          <FieldDescription>Send your message before closing this panel. Closing it clears your draft.</FieldDescription>
        </Field>
      </fieldset>
      <div className="flex gap-2">
        <Button type="submit" disabled={send.isPending}>
          {send.isPending && <Spinner />} {send.isPending ? "Sending" : "Send"}
        </Button>
      </div>
    </form>
  )
}
