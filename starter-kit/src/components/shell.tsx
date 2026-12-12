import { Link, Outlet, useNavigate, useSearch } from "@tanstack/react-router"
import {
  BellIcon,
  FolderIcon,
  HomeIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "cn"

import { COLOR_THEMES, type ColorTheme, type ThemeChoice, useTheme } from "../theme.tsx"
import { RightPanel } from "./right-panel.tsx"

// The top-level sections. Add yours here; the sidebar and the phone tab bar read this list.
const SECTIONS = [
  { to: "/", label: "Overview", icon: HomeIcon },
  { to: "/projects", label: "Projects", icon: FolderIcon },
] as const

const COLLAPSED_KEY = "sidebar-collapsed"

const MODES: Array<{ choice: ThemeChoice; label: string }> = [
  { choice: "system", label: "System" },
  { choice: "light", label: "Light" },
  { choice: "dark", label: "Dark" },
]

function AccountMenu() {
  const { choice, choose, colorTheme, chooseColorTheme } = useTheme()
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Account" />}>
        <UserIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>Preferences</DropdownMenuItem>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={colorTheme} onValueChange={(value) => chooseColorTheme(value as ColorTheme)}>
            {COLOR_THEMES.map((theme) => (
              <DropdownMenuRadioItem key={theme.value} value={theme.value}>
                {theme.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Mode</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={choice} onValueChange={(value) => choose(value as ThemeChoice)}>
            {MODES.map((mode) => (
              <DropdownMenuRadioItem key={mode.choice} value={mode.choice}>
                {mode.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SideLink({ to, label, icon: Icon, collapsed }: { to: string; label: string; icon: typeof HomeIcon; collapsed: boolean }) {
  return (
    <Tooltip disabled={!collapsed}>
      <TooltipTrigger
        render={
          <Link
            to={to}
            activeOptions={{ exact: to === "/", includeSearch: false }}
            className={cn(
              "flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground data-[status=active]:bg-card data-[status=active]:text-foreground data-[status=active]:shadow-xs",
              collapsed && "justify-center px-0"
            )}
          />
        }
      >
        <Icon className="size-[18px] shrink-0" aria-hidden="true" />
        {collapsed ? <span className="sr-only">{label}</span> : label}
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

// The one search, in the top bar. This app's only list is the projects, so it searches
// them; the search lives in the link, so a shared link opens the same list.
function TopSearch() {
  const { q = "" } = useSearch({ strict: false })
  const navigate = useNavigate()
  return (
    <div className="relative max-w-md flex-1">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label="Search projects"
        placeholder="Search projects"
        className="pl-9"
        value={q}
        onChange={(event) => navigate({ to: "/projects", search: { q: event.target.value || undefined }, replace: true })}
      />
    </div>
  )
}

// The frame every page sits in: a sidebar that collapses Outlook-style to icons and
// remembers it, a top bar with search, notifications and the account menu, and on a
// phone a floating tab bar instead of the sidebar. One right-hand panel at a time.
export function Shell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === "1")
  const [panel, setPanel] = useState<"notifications" | null>(null)
  const collapse = (next: boolean) => {
    setCollapsed(next)
    localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0")
  }
  return (
    <TooltipProvider delay={300}>
      <div className="flex min-h-svh">
        <aside
          className={cn(
            "sticky top-0 hidden h-svh shrink-0 flex-col gap-6 overflow-y-auto px-3 py-5 transition-[width] duration-200 md:flex",
            collapsed ? "w-[76px]" : "w-[248px]"
          )}
        >
          <header className={cn("flex items-center gap-2", collapsed && "flex-col")}>
            <Link to="/" className={cn("flex h-10 items-center px-3 text-[1.05rem] tracking-[.03em]", collapsed && "px-0")}>
              {collapsed ? "A" : "app"}
            </Link>
            <Button
              variant="ghost"
              size="icon-sm"
              className={cn(!collapsed && "ml-auto")}
              aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
              onClick={() => collapse(!collapsed)}
            >
              {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
            </Button>
          </header>
          <nav aria-label="Sections" className="grid gap-1">
            {SECTIONS.map((section) => (
              <SideLink key={section.to} {...section} collapsed={collapsed} />
            ))}
          </nav>
          <div className="mt-auto grid">
            <SideLink to="/settings" label="Settings" icon={SettingsIcon} collapsed={collapsed} />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-background/70 px-4 backdrop-blur-md md:px-10">
            <TopSearch />
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto"
              aria-label="Notifications"
              onClick={() => setPanel("notifications")}
            >
              <BellIcon />
            </Button>
            <AccountMenu />
          </header>
          <main className="px-4 pt-5 pb-28 md:px-10 md:pt-9">
            <Outlet />
          </main>
        </div>
      </div>
      <nav
        aria-label="Sections"
        className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex justify-around rounded-lg bg-card p-1 shadow-float md:hidden"
      >
        {[...SECTIONS, { to: "/settings", label: "Settings", icon: SettingsIcon }].map((section) => (
          <Link
            key={section.to}
            to={section.to}
            activeOptions={{ exact: section.to === "/", includeSearch: false }}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-md py-1.5 text-[11px] text-muted-foreground data-[status=active]:text-foreground"
          >
            <section.icon className="size-5" aria-hidden="true" />
            {section.label}
          </Link>
        ))}
      </nav>
      {panel === "notifications" && (
        <RightPanel title="Notifications" onClose={() => setPanel(null)}>
          <p className="text-sm text-muted-foreground">You're all caught up.</p>
        </RightPanel>
      )}
    </TooltipProvider>
  )
}
