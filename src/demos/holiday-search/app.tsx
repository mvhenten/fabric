import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  CheckIcon,
  HomeIcon,
  type LucideIcon,
  MessageCircleIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SearchIcon,
  SettingsIcon,
  Share2Icon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import { ColorModeMenuGroup } from "@/components/shell/ColorModeMenuGroup"
import { ColorThemeMenuGroup } from "@/components/shell/ColorThemeMenuGroup"
import { type PrimaryAction, PrimaryActionButton } from "@/components/shell/PrimaryAction"
import { TabBar } from "@/components/shell/TabBar"
import { Button } from "@/components/ui/button"
import { CopyLabel } from "@/components/ui/copy-value"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { applyColorMode, storedColorMode } from "@/lib/color-mode"
import { cn } from "cn"

import { navigate, useUrl } from "../agent-sandbox-runtime/parts"
import { FIRST_BRIEF } from "./data"
import { Group } from "./group"
import { HomePanel } from "./home-panel"
import { Homes } from "./homes"
import { FIRST_CHAT, Plan } from "./plan"

type SectionId = "plan" | "homes" | "group"

const SECTIONS: Array<{ id: SectionId; label: string; icon: LucideIcon }> = [
  { id: "plan", label: "Plan", icon: MessageCircleIcon },
  { id: "homes", label: "Homes", icon: HomeIcon },
  { id: "group", label: "Group", icon: UsersIcon },
]

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false } },
})

export default function HolidaySearch() {
  return (
    <QueryClientProvider client={client}>
      <TooltipProvider delay={300}>
        <Shell />
      </TooltipProvider>
    </QueryClientProvider>
  )
}

const go = (section: SectionId) => navigate({ section: section === "plan" ? null : section }, true, true)

// The app shell: a sidebar that collapses to icons, a top bar with the one search, the
// Share action and the account menu, and the right-hand panel for the open home. Below
// the 3xl container size, a floating tab bar replaces the sidebar and holds Share.
function Shell() {
  const params = useUrl()
  const section = SECTIONS.find((s) => s.id === params.get("section")) ?? SECTIONS[0]
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("fabric-sidebar") === "collapsed")
  const [brief, setBrief] = useState(FIRST_BRIEF)
  const [chat, setChat] = useState(FIRST_CHAT)
  const [copied, setCopied] = useState(false)
  const home = params.get("home")

  // Follow the system theme while the user hasn't picked one.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const follow = () => storedColorMode() === "auto" && applyColorMode("auto")
    media.addEventListener("change", follow)
    return () => media.removeEventListener("change", follow)
  }, [])

  const toggleSidebar = () => {
    localStorage.setItem("fabric-sidebar", collapsed ? "open" : "collapsed")
    setCollapsed(!collapsed)
  }
  // Share copies a link to the page exactly as you see it: the section, view, search,
  // filters, sort, page and the open home.
  const share: PrimaryAction = {
    label: <CopyLabel copied={copied} label="Share" copiedLabel="Link copied" />,
    icon: copied ? CheckIcon : Share2Icon,
    onClick: async () => {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    },
  }

  // not-content opts out of the documentation site's prose styles for lists and links.
  return (
    <div className="not-content @container relative h-full overflow-hidden wash text-foreground">
      <div className="flex h-full">
        <aside
          className={cn(
            "hidden h-full shrink-0 flex-col gap-6 px-3 py-5 transition-[width] duration-200 motion-reduce:transition-none @3xl:flex",
            collapsed ? "w-[76px]" : "w-[232px]"
          )}
        >
          <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
            <a href="/" className={cn("flex h-10 items-center px-3 text-[1.05rem] tracking-[.03em]", collapsed && "px-0")}>
              {collapsed ? "H" : "holiday"}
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
          <nav aria-label="Sections" className="sidebar-nav grid gap-1">
            {SECTIONS.map((item) => (
              <NavItem key={item.id} item={item} current={item.id === section.id} collapsed={collapsed} />
            ))}
          </nav>
          <Button
            variant="ghost"
            className={cn(collapsed ? "justify-center" : "justify-start px-3")}
            aria-label="Settings"
            render={<a href="/settings/" />}
            nativeButton={false}
          >
            <SettingsIcon />
            {!collapsed && "Settings"}
          </Button>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 px-4 @3xl:px-8">
            {/* The one search looks through the homes; typing anywhere moves to Homes. */}
            <div role="search" className="relative max-w-md flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search homes"
                placeholder="Search homes, places and sites"
                className="pl-9"
                value={params.get("q") ?? ""}
                onChange={(event) =>
                  section.id === "homes"
                    ? navigate({ q: event.target.value, page: null })
                    : navigate({ section: "homes", q: event.target.value }, true, true)
                }
              />
            </div>
            <PrimaryActionButton action={share} className="ml-auto hidden @3xl:inline-flex" />
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="ml-auto @3xl:ml-0" aria-label="Account" />}>
                <UserIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <ColorThemeMenuGroup />
                <ColorModeMenuGroup />
                <DropdownMenuItem render={<a href="/" />}>Back to Fabric</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main
            className={cn(
              "min-h-0 flex-1 px-4 pt-2 pb-24 @3xl:px-8 @3xl:pt-5 @3xl:pb-8",
              section.id === "plan" ? "overflow-hidden" : "overflow-y-auto"
            )}
          >
            {section.id === "plan" && (
              <Plan chat={chat} brief={brief} onChat={setChat} onBrief={setBrief} onShowHomes={() => go("homes")} />
            )}
            {section.id === "homes" && <Homes params={params} brief={brief} onPlan={() => go("plan")} />}
            {section.id === "group" && <Group brief={brief} selected={home} />}
          </main>
        </div>
      </div>
      <TabBar
        className="@3xl:hidden"
        tabs={SECTIONS.map((item) => ({ ...item, current: item.id === section.id, onClick: () => go(item.id) }))}
        action={share}
      />
      {home && <HomePanel key={home} id={home} brief={brief} onClose={() => navigate({ home: null }, true)} />}
    </div>
  )
}

function NavItem({ item, current, collapsed }: { item: (typeof SECTIONS)[number]; current: boolean; collapsed: boolean }) {
  return (
    <Tooltip disabled={!collapsed}>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-current={current ? "page" : undefined}
            onClick={() => go(item.id)}
            className={cn(
              "flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs",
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
