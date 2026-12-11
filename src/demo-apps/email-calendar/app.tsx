import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query"
import {
  ArchiveIcon,
  ArrowLeftIcon,
  BellIcon,
  CalendarDaysIcon,
  CheckIcon,
  FileTextIcon,
  InboxIcon,
  LifeBuoyIcon,
  MailIcon,
  MonitorIcon,
  MoonIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SendIcon,
  SettingsIcon,
  SunIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"
import { type ComponentType, type ReactNode, useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "cn"

import { RightPanel } from "../../demos/right-hand-panel"
import { CalendarPage } from "./calendar"
import { CALENDARS, type CalendarId, EVENTS, fetchUnreadCounts, FOLDERS, type FolderId } from "./data"
import { ComposePanel, type Draft, MailPage } from "./mail"
import { NotificationsPanel } from "./notifications"
import { TopSearch } from "./search"
import { type Section, useUrlState } from "./url-state"

const FOLDER_ICONS: Record<FolderId, ComponentType<{ className?: string }>> = {
  inbox: InboxIcon,
  drafts: FileTextIcon,
  sent: SendIcon,
  archive: ArchiveIcon,
  support: LifeBuoyIcon,
  trash: Trash2Icon,
}

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false } },
})

export type Panel = { kind: "compose"; draft: Draft } | { kind: "notifications" } | null

// The email and calendar demo. The shell holds the sidebar (sections, with the folders
// and calendars under them), the top bar, and the one right-hand panel that can be
// open at a time.
export default function EmailCalendarApp() {
  return (
    <QueryClientProvider client={client}>
      <TooltipProvider delay={300}>
        <App />
      </TooltipProvider>
    </QueryClientProvider>
  )
}

function App() {
  const { params, navigate } = useUrlState()
  const section: Section = params.get("section") === "calendar" ? "calendar" : "mail"
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1100)
  const [panel, setPanel] = useState<Panel>(null)
  const [events, setEvents] = useState(EVENTS)
  const [shown, setShown] = useState<CalendarId[]>(CALENDARS.map((c) => c.id))

  // Only one right-hand panel is open at a time: opening one closes the event panel.
  const open = (next: Panel) => {
    if (params.get("event")) navigate({ event: null }, { replace: true })
    setPanel(next)
  }
  const goTo = (patch: Record<string, string | null>) => {
    setPanel(null)
    navigate(patch)
  }

  return (
    <div className="@container relative flex h-dvh overflow-hidden wash text-foreground">
      <aside
        className={cn(
          "hidden h-full shrink-0 flex-col gap-5 px-3 py-4 transition-[width] duration-200 md:flex",
          collapsed ? "w-[68px]" : "w-60"
        )}
      >
        <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
          <span className={cn("flex h-9 items-center px-3 text-[1.05rem] tracking-[.03em]", collapsed && "px-0")}>
            {collapsed ? "N" : "northwind"}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn(!collapsed && "ml-auto")}
            aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
          </Button>
        </div>
        <nav aria-label="Sections" className="grid gap-4 overflow-y-auto">
          <div className="grid gap-1">
            <SideLink
              label="Mail"
              icon={MailIcon}
              collapsed={collapsed}
              current={section === "mail"}
              onClick={() => goTo({ section: null, folder: null, message: null, q: null, filter: null, page: null })}
            />
            {section === "mail" && <FolderLinks collapsed={collapsed} folder={params.get("folder")} goTo={goTo} />}
          </div>
          <div className="grid gap-1">
            <SideLink
              label="Calendar"
              icon={CalendarDaysIcon}
              collapsed={collapsed}
              current={section === "calendar"}
              onClick={() => goTo({ section: "calendar", folder: null, message: null, q: null, filter: null, sort: null, page: null })}
            />
            {section === "calendar" && !collapsed && (
              <fieldset className="grid gap-1 pl-[2.125rem]">
                <legend className="sr-only">Calendars to show</legend>
                {CALENDARS.map((calendar) => (
                  <label key={calendar.id} className="flex h-8 items-center gap-2.5 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground">
                    <Checkbox
                      checked={shown.includes(calendar.id)}
                      onCheckedChange={(checked) =>
                        setShown((all) => (checked ? [...all, calendar.id] : all.filter((id) => id !== calendar.id)))
                      }
                      style={{ "--c": calendar.color } as React.CSSProperties}
                      className="data-checked:border-[var(--c)] data-checked:bg-[var(--c)]"
                    />
                    {calendar.label}
                  </label>
                ))}
              </fieldset>
            )}
          </div>
        </nav>
        <div className="mt-auto grid gap-1 border-t pt-3">
          <SideLink label="Back to Fabric" icon={ArrowLeftIcon} collapsed={collapsed} href="/" />
          <SideLink label="Settings" icon={SettingsIcon} collapsed={collapsed} href="/settings/" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 px-4 md:px-6">
          <TopSearch goTo={goTo} />
          <Button variant="ghost" size="icon" className="ml-auto" aria-label="Notifications" onClick={() => open({ kind: "notifications" })}>
            <BellIcon />
          </Button>
          <AccountMenu />
        </header>
        <main className="min-h-0 flex-1 pb-20 md:pb-0">
          {section === "mail" ? (
            <MailPage params={params} navigate={navigate} events={events} onCompose={(draft) => open({ kind: "compose", draft })} />
          ) : (
            <CalendarPage
              params={params}
              navigate={(patch, options) => {
                if (patch.event) setPanel(null)
                navigate(patch, options)
              }}
              events={events}
              setEvents={setEvents}
              shown={shown}
              setShown={setShown}
              panelOpen={panel !== null}
            />
          )}
        </main>
      </div>

      {/* Phones and portrait tablets: a floating tab bar replaces the sidebar. */}
      <nav aria-label="Sections" className="absolute inset-x-4 bottom-4 z-10 flex justify-around rounded-full bg-card p-1 shadow-float md:hidden">
        {[
          { label: "Mail", icon: MailIcon, current: section === "mail", patch: { section: null, message: null } },
          { label: "Calendar", icon: CalendarDaysIcon, current: section === "calendar", patch: { section: "calendar", message: null } },
          { label: "Settings", icon: SettingsIcon, current: false, href: "/settings/" },
        ].map((item) => {
          const className =
            "flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] text-muted-foreground aria-[current=page]:text-foreground"
          const body = (
            <>
              <item.icon className="size-5" aria-hidden="true" />
              {item.label}
            </>
          )
          return item.href ? (
            <a key={item.label} href={item.href} className={className}>{body}</a>
          ) : (
            <button
              key={item.label}
              type="button"
              aria-current={item.current ? "page" : undefined}
              onClick={() => goTo(item.patch!)}
              className={className}
            >
              {body}
            </button>
          )
        })}
      </nav>

      {panel?.kind === "compose" && (
        <RightPanel title={panel.draft.subject || "New message"} width="two-thirds" onClose={() => setPanel(null)}>
          <ComposePanel
            draft={panel.draft}
            onChange={(draft) => setPanel({ kind: "compose", draft })}
            onSent={() => setPanel(null)}
          />
        </RightPanel>
      )}
      {panel?.kind === "notifications" && (
        <RightPanel title="Notifications" onClose={() => setPanel(null)}>
          <NotificationsPanel goTo={goTo} />
        </RightPanel>
      )}
    </div>
  )
}

function FolderLinks({
  collapsed,
  folder,
  goTo,
}: {
  collapsed: boolean
  folder: string | null
  goTo: (patch: Record<string, string | null>) => void
}) {
  const unread = useQuery({ queryKey: ["unread"], queryFn: fetchUnreadCounts })
  return (
    <ul className={cn("grid gap-0.5", !collapsed && "pl-[2.125rem]")} aria-label="Folders">
      {FOLDERS.map((f) => {
        const Icon = FOLDER_ICONS[f.id]
        const count = unread.data?.[f.id] ?? 0
        const current = (folder ?? "inbox") === f.id
        return (
          <li key={f.id}>
            <Tooltip disabled={!collapsed}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-current={current ? "page" : undefined}
                    onClick={() => goTo({ folder: f.id === "inbox" ? null : f.id, message: null, q: null, filter: null, page: null })}
                    className={cn(
                      "flex h-8 w-full items-center gap-2.5 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-xs",
                      collapsed && "justify-center px-0"
                    )}
                  />
                }
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {collapsed ? (
                  <span className="sr-only">{f.label}</span>
                ) : (
                  <>
                    <span className="flex-1 text-left">{f.label}</span>
                    {count > 0 && <span className="text-xs tabular-nums text-faint">{count}<span className="sr-only"> unread</span></span>}
                  </>
                )}
              </TooltipTrigger>
              <TooltipContent side="right">{count > 0 ? `${f.label} (${count} unread)` : f.label}</TooltipContent>
            </Tooltip>
          </li>
        )
      })}
    </ul>
  )
}

function SideLink({
  label,
  icon: Icon,
  collapsed,
  current = false,
  href,
  onClick,
}: {
  label: string
  icon: ComponentType<{ className?: string }>
  collapsed: boolean
  current?: boolean
  href?: string
  onClick?: () => void
}) {
  const className = cn(
    "flex h-9 w-full items-center gap-3 rounded-full px-3 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs",
    collapsed && "justify-center px-0"
  )
  const body: ReactNode = (
    <>
      <Icon className="size-[18px] shrink-0" aria-hidden="true" />
      {collapsed ? <span className="sr-only">{label}</span> : label}
    </>
  )
  return (
    <Tooltip disabled={!collapsed}>
      <TooltipTrigger
        render={
          href ? (
            <a href={href} className={className} />
          ) : (
            <button type="button" aria-current={current ? "page" : undefined} onClick={onClick} className={className} />
          )
        }
      >
        {body}
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

const THEMES = [
  { choice: "", label: "System", icon: MonitorIcon },
  { choice: "light", label: "Light", icon: SunIcon },
  { choice: "dark", label: "Dark", icon: MoonIcon },
] as const

// The account menu holds preferences and the theme. The theme pick is the one the
// rest of the site keeps, so the demo and the docs always match.
function AccountMenu() {
  const [choice, setChoice] = useState(() => localStorage.getItem("starlight-theme") ?? "")
  const choose = (next: string) => {
    localStorage.setItem("starlight-theme", next)
    const light = next === "light" || (next === "" && window.matchMedia("(prefers-color-scheme: light)").matches)
    document.documentElement.dataset.theme = light ? "light" : "dark"
    setChoice(next)
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Account" />}>
        <UserIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem render={<a href="/settings/" />}>Preferences</DropdownMenuItem>
        <DropdownMenuSeparator />
        {THEMES.map((theme) => (
          <DropdownMenuItem key={theme.label} onClick={() => choose(theme.choice)}>
            <theme.icon />
            {theme.label}
            {choice === theme.choice && <CheckIcon className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
