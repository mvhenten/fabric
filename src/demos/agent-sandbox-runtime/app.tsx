import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  BellIcon,
  BoxIcon,
  CircleAlertIcon,
  HomeIcon,
  type LucideIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SearchIcon,
  ServerIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "cn"

import { RightPanel } from "../right-hand-panel"
import { BoxPanel } from "./box-panel"
import { Boxes } from "./boxes"
import { BOXES, HOSTS } from "./data"
import { Hosts } from "./hosts"
import { Overview } from "./overview"
import { ago, navigate, useUrl } from "./parts"
import { Settings, applyTheme } from "./settings"

type SectionId = "overview" | "hosts" | "boxes" | "settings"

const SECTIONS: Array<{ id: SectionId; label: string; icon: LucideIcon; title: string }> = [
  { id: "overview", label: "Overview", icon: HomeIcon, title: "Overview" },
  { id: "hosts", label: "Hosts", icon: ServerIcon, title: "Hosts" },
  { id: "boxes", label: "Boxes", icon: BoxIcon, title: "Boxes and sessions" },
]
const SETTINGS = { id: "settings" as const, label: "Settings", icon: SettingsIcon, title: "Settings" }
const ALL = [...SECTIONS, SETTINGS]

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false } },
})

export default function AgentSandboxRuntime() {
  return (
    <QueryClientProvider client={client}>
      <TooltipProvider delay={300}>
        <Shell />
      </TooltipProvider>
    </QueryClientProvider>
  )
}

const go = (section: SectionId) => navigate({ section: section === "overview" ? null : section }, true, true)

// The app shell: a sidebar that collapses Outlook-style, a top bar with search,
// notifications and the account menu, a compact page header, and one right-hand panel
// at a time. Below the md container size, a floating tab bar replaces the sidebar.
function Shell() {
  const params = useUrl()
  const section = ALL.find((s) => s.id === params.get("section")) ?? SECTIONS[0]
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("fabric-sidebar") === "collapsed")
  const [panel, setPanel] = useState<"notifications" | "help" | null>(null)
  const [search, setSearch] = useState("")
  const box = params.get("box")
  const host = params.get("host")

  // Only one right-hand panel is open at a time: picking a box closes help or notifications.
  useEffect(() => {
    if (box) setPanel(null)
  }, [box])
  // Follow the system theme while the user hasn't picked one.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const follow = () => !localStorage.getItem("starlight-theme") && applyTheme("auto")
    media.addEventListener("change", follow)
    return () => media.removeEventListener("change", follow)
  }, [])

  const openPanel = (next: "notifications" | "help") => {
    navigate({ box: null, tab: null })
    setPanel(next)
  }
  const toggleSidebar = () => {
    localStorage.setItem("fabric-sidebar", collapsed ? "open" : "collapsed")
    setCollapsed(!collapsed)
  }

  // not-content opts out of the documentation site's prose styles for lists and links.
  return (
    <div className="not-content @container relative h-dvh overflow-hidden wash text-foreground">
      <div className="flex h-full">
        <aside
          className={cn(
            "hidden h-full shrink-0 flex-col gap-6 px-3 py-5 transition-[width] duration-200 @md:flex",
            collapsed ? "w-[76px]" : "w-[248px]"
          )}
        >
          <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
            <a href="/" className={cn("flex h-10 items-center px-3 text-[1.05rem] tracking-[.03em]", collapsed && "px-0")}>
              {collapsed ? "S" : "sandbox"}
            </a>
            <Button
              variant="ghost"
              size="icon-sm"
              className={cn(!collapsed && "ml-auto")}
              aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
              onClick={toggleSidebar}
            >
              {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
            </Button>
          </div>
          <nav aria-label="Sections" className="grid gap-1">
            {SECTIONS.map((item) => (
              <NavItem key={item.id} item={item} current={item.id === section.id} collapsed={collapsed} />
            ))}
          </nav>
          <div className="mt-auto">
            <NavItem item={SETTINGS} current={section.id === "settings"} collapsed={collapsed} />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 px-4 @md:px-10">
            <form
              role="search"
              className="relative max-w-md flex-1"
              onSubmit={(event) => {
                event.preventDefault()
                navigate({ section: "boxes", q: search }, true, true)
              }}
            >
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search boxes and sessions"
                placeholder="Search boxes, tasks and repositories"
                className="pl-9"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </form>
            <Button
              variant="ghost"
              size="icon"
              className="relative ml-auto"
              aria-label="Notifications, 2 unread"
              onClick={() => openPanel("notifications")}
            >
              <BellIcon />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive" aria-hidden="true" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Account" />}>
                <UserIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => go("settings")}>Preferences</DropdownMenuItem>
                <DropdownMenuItem render={<a href="/" />}>Back to Fabric</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-24 @md:px-10 @md:pt-7 @md:pb-10">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<button type="button" onClick={() => go("overview")} />}>Sandbox runtime</BreadcrumbLink>
                </BreadcrumbItem>
                {section.id !== "overview" && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      {section.id === "hosts" && host ? (
                        <BreadcrumbLink render={<button type="button" onClick={() => navigate({ host: null }, true)} />}>
                          {section.label}
                        </BreadcrumbLink>
                      ) : (
                        <BreadcrumbPage>{section.label}</BreadcrumbPage>
                      )}
                    </BreadcrumbItem>
                  </>
                )}
                {section.id === "hosts" && host && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{host}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
            <h1 className="mt-1 mb-6 text-xl font-title">{section.title}</h1>
            {section.id === "overview" && <Overview onHelp={() => openPanel("help")} />}
            {section.id === "hosts" && <Hosts params={params} onHelp={() => openPanel("help")} />}
            {section.id === "boxes" && <Boxes params={params} />}
            {section.id === "settings" && <Settings />}
          </main>
        </div>
      </div>
      {/* Phones and portrait tablets: a floating tab bar replaces the sidebar. */}
      <nav
        aria-label="Sections"
        className="absolute inset-x-4 bottom-4 z-10 flex justify-around rounded-full bg-card p-1 shadow-float @md:hidden"
      >
        {ALL.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={item.id === section.id ? "page" : undefined}
            onClick={() => go(item.id)}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] text-muted-foreground aria-[current=page]:text-foreground"
          >
            <item.icon className="size-5" aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </nav>
      {box ? (
        <BoxPanel id={box} tab={params.get("tab")} onClose={() => navigate({ box: null, tab: null }, true)} />
      ) : panel === "notifications" ? (
        <Notifications onClose={() => setPanel(null)} />
      ) : panel === "help" ? (
        <RightPanel title="About capacity" onClose={() => setPanel(null)}>
          <div className="grid gap-3 text-sm">
            <p>Each host has a fixed number of box slots, set from its CPUs and memory.</p>
            <p>
              A box holds a slot while it starts, runs, idles, pauses or has failed. Only a stopped box gives its slot back; its disk stays
              until it is destroyed.
            </p>
            <p>
              The fleet's share leaves out draining and unreachable hosts, because they take no new boxes. For example: 24 of 32 slots used
              is 75%.
            </p>
          </div>
        </RightPanel>
      ) : null}
    </div>
  )
}

function NavItem({ item, current, collapsed }: { item: (typeof ALL)[number]; current: boolean; collapsed: boolean }) {
  return (
    <Tooltip disabled={!collapsed}>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-current={current ? "page" : undefined}
            onClick={() => go(item.id)}
            className={cn(
              "flex h-10 w-full items-center gap-3 rounded-full px-3 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs",
              collapsed && "justify-center px-0"
            )}
          />
        }
      >
        <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
        {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
      </TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  )
}

// Notifications group by day, then by type; repeats merge into one card with its actions.
function Notifications({ onClose }: { onClose: () => void }) {
  const failed = BOXES.filter((b) => b.state === "Failed" && b.failure?.startsWith("Out of memory"))
  const down = HOSTS.find((h) => h.state === "Unreachable")!
  const draining = HOSTS.find((h) => h.state === "Draining")!
  const [read, setRead] = useState<string[]>([])
  const cards = [
    {
      id: "host",
      title: `${down.id} stopped answering`,
      body: `Since ${ago(down.lastSeen)}. Its boxes can't take commands.`,
      action: "Open the host",
      open: () => navigate({ section: "hosts", host: down.id }, true, true),
    },
    {
      id: "oom",
      title: `${failed.length} boxes ran out of memory`,
      body: "Each can restore its last snapshot, or start again with more memory.",
      action: "Show the failed boxes",
      open: () => navigate({ section: "boxes", state: "Failed" }, true, true),
    },
    {
      id: "drain",
      title: `${draining.id} is draining for a kernel update`,
      body: "No new boxes start there.",
      action: "Open the host",
      open: () => navigate({ section: "hosts", host: draining.id }, true, true),
    },
  ]
  return (
    <RightPanel title="Notifications" onClose={onClose}>
      <div className="flex items-center">
        <h3 className="text-xs tracking-label text-faint uppercase">Today</h3>
        <Button variant="link" size="sm" className="ml-auto" onClick={() => setRead(cards.map((c) => c.id))}>
          Mark all read
        </Button>
      </div>
      <ul className="grid gap-2">
        {cards.map((card) => (
          <li key={card.id} className={cn("grid gap-1 rounded-lg bg-background p-3 text-sm shadow-xs", read.includes(card.id) && "opacity-60")}>
            <p className="flex items-center gap-2 font-label">
              {card.id !== "drain" && <CircleAlertIcon className="size-4 text-destructive" aria-hidden="true" />}
              {card.title}
            </p>
            <p className="text-muted-foreground">{card.body}</p>
            <div className="mt-1 flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  onClose()
                  card.open()
                }}
              >
                {card.action}
              </Button>
              {!read.includes(card.id) && (
                <Button size="sm" variant="ghost" onClick={() => setRead([...read, card.id])}>
                  Mark read
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </RightPanel>
  )
}
