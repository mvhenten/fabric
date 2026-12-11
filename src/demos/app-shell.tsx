import {
  BellIcon,
  CalendarIcon,
  FileIcon,
  FolderIcon,
  HomeIcon,
  InboxIcon,
  LineChartIcon,
  MoreHorizontalIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import { type CSSProperties, useEffect, useRef, useState } from "react"

import { resizable, storeCollapsed, storedCollapsed, storedWidth } from "@/components/shell/pane"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "cn"

import { RightPanel } from "./right-hand-panel"

const SECTIONS = [
  { label: "Overview", icon: HomeIcon },
  { label: "Projects", icon: FolderIcon },
  { label: "People", icon: UsersIcon },
  { label: "Calendar", icon: CalendarIcon },
  { label: "Reports", icon: LineChartIcon },
  { label: "Inbox", icon: InboxIcon },
  { label: "Files", icon: FileIcon },
]

// The shell every page sits in: a sidebar that collapses Outlook-style to icons, a top
// bar with search, notifications and the account menu, and a compact page header.
// Open, the viewer drags the sidebar's edge to resize it; width and collapsed state persist.
// The sample answers to its own width: below the md container size it shows the
// phone layout, with a floating tab bar instead of the sidebar.
export default function AppShellSample() {
  const [collapsed, setCollapsed] = useState(() => storedCollapsed("sample-sidebar"))
  const sidebar = useRef<HTMLElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const toggle = () => {
    storeCollapsed("sample-sidebar", !collapsed)
    setCollapsed(!collapsed)
  }
  useEffect(() => {
    if (collapsed) return
    const pane = sidebar.current!
    return resizable(handle.current!, {
      name: "sample-sidebar",
      edge: "end",
      min: 200,
      max: () => 400,
      width: () => pane.getBoundingClientRect().width,
      apply: (w) => pane.style.setProperty("--sidebar-w", `${w}px`),
    })
  }, [collapsed])
  const [section, setSection] = useState("Projects")
  const [notifications, setNotifications] = useState(false)
  return (
    <TooltipProvider delay={300}>
      <div className="@container relative h-[560px] wash">
        <div className="flex h-full">
          <aside
            ref={sidebar}
            style={{ "--sidebar-w": `${storedWidth("sample-sidebar") ?? 248}px` } as CSSProperties}
            className={cn(
              "relative hidden h-full shrink-0 flex-col gap-6 px-3 py-5 @md:flex",
              collapsed ? "w-[76px]" : "w-(--sidebar-w)"
            )}
          >
            {!collapsed && (
              <div
                ref={handle}
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize the sidebar"
                tabIndex={0}
                className="pane-handle -right-1"
              />
            )}
            <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
              <span className={cn("flex h-10 items-center px-3 text-[1.05rem] tracking-[.03em]", collapsed && "px-0")}>
                {collapsed ? "F" : "fabric"}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                className={cn(!collapsed && "ml-auto")}
                aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
                onClick={toggle}
              >
                {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
              </Button>
            </div>
            <nav aria-label="Sections" className="grid gap-1">
              {SECTIONS.map((item) => (
                <Tooltip key={item.label} disabled={!collapsed}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        aria-current={item.label === section ? "page" : undefined}
                        onClick={() => setSection(item.label)}
                        className={cn(
                          "flex h-10 items-center gap-3 rounded-full px-3 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs",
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
              ))}
            </nav>
            <Button
              variant="ghost"
              className={cn("mt-auto", collapsed ? "justify-center" : "justify-start px-3")}
              aria-label="Settings"
            >
              <SettingsIcon />
              {!collapsed && "Settings"}
            </Button>
          </aside>
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-2 px-4 @md:px-10">
              <div className="relative max-w-md flex-1">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input aria-label="Search" placeholder="Search projects, people and files" className="pl-9" />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto"
                aria-label="Notifications"
                onClick={() => setNotifications(true)}
              >
                <BellIcon />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Account" />}>
                  <UserIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Preferences</DropdownMenuItem>
                  <DropdownMenuItem>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </header>
            <main className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-24 @md:px-10 @md:pt-9">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="#">{section}</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Website relaunch</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <h1 className="mt-1 text-xl font-title">Website relaunch</h1>
              <Tabs defaultValue="board" className="mt-3">
                <TabsList>
                  <TabsTrigger value="board">Board</TabsTrigger>
                  <TabsTrigger value="list">List</TabsTrigger>
                  <TabsTrigger value="gantt">Gantt</TabsTrigger>
                  <TabsTrigger value="calendar">Calendar</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="mt-6 grid gap-4 @lg:grid-cols-3">
                {["Open tasks", "Due this week", "Done"].map((label, i) => (
                  <div key={label} className="rounded-lg bg-card p-5 shadow-soft">
                    <p className="text-xs text-faint">{label}</p>
                    <p className="text-2xl font-title">{[24, 7, 112][i]}</p>
                  </div>
                ))}
              </div>
            </main>
          </div>
        </div>
        {/* Phones and portrait tablets: a floating tab bar replaces the sidebar. */}
        <nav
          aria-label="Sections"
          className="absolute inset-x-4 bottom-4 flex justify-around rounded-full bg-card p-1 shadow-float @md:hidden"
        >
          {[...SECTIONS.slice(0, 4), { label: "More", icon: MoreHorizontalIcon }].map((item) => (
            <button
              key={item.label}
              type="button"
              aria-current={item.label === section ? "page" : undefined}
              onClick={() => setSection(item.label)}
              className="flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] text-muted-foreground aria-[current=page]:text-foreground"
            >
              <item.icon className="size-5" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>
        {notifications && (
          <RightPanel title="Notifications" onClose={() => setNotifications(false)}>
            <p className="text-sm text-muted-foreground">See the Notifications component for the full panel.</p>
          </RightPanel>
        )}
      </div>
    </TooltipProvider>
  )
}
