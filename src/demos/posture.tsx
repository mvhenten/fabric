import { CalendarDaysIcon, InboxIcon, SettingsIcon } from "lucide-react"

const SECTIONS = [
  { label: "Inbox", icon: InboxIcon },
  { label: "Calendar", icon: CalendarDaysIcon },
  { label: "Settings", icon: SettingsIcon },
]

// The desktop: variant and the safe-area-frame utility. The frame shows the phone or the
// desktop layout for the window it sits in. The tokens sample shows it too.
export function PostureFrame() {
  return (
    <div className="grid gap-2">
      <p className="text-dense text-muted-foreground">
        The <code>desktop:</code> variant follows the window, not this frame. A wide window with a mouse gets the
        sidebar. A phone, or a tablet held upright, gets the tab bar, however wide it is.
      </p>
      {/* safe-area-frame keeps the content and the tab bar clear of the notch and the home bar on a home
          screen app. The tab bar sits in the flow, so the frame's padding moves it too. */}
      <div className="safe-area-frame flex h-56 flex-col overflow-hidden rounded-xl border bg-background desktop:flex-row">
        <nav aria-label="Sidebar" className="hidden w-40 shrink-0 flex-col gap-1 border-r p-3 desktop:flex">
          {SECTIONS.map((s) => (
            <span key={s.label} className="flex h-8 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground">
              <s.icon className="size-4" aria-hidden="true" /> {s.label}
            </span>
          ))}
        </nav>
        <div className="grid min-h-0 flex-1 content-start gap-1 p-4">
          <p className="text-sm font-medium">
            <span className="desktop:hidden">Phone layout</span>
            <span className="hidden desktop:inline">Desktop layout</span>
          </p>
          <p className="text-dense text-muted-foreground">
            <span className="desktop:hidden">A tab bar replaces the sidebar.</span>
            <span className="hidden desktop:inline">The sidebar sits beside the content.</span>
          </p>
        </div>
        <nav aria-label="Tab bar" className="m-3 mt-0 flex justify-around rounded-lg bg-card p-1 shadow-float desktop:hidden">
          {SECTIONS.map((s) => (
            <span key={s.label} className="flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] text-muted-foreground">
              <s.icon className="size-5" aria-hidden="true" /> {s.label}
            </span>
          ))}
        </nav>
      </div>
    </div>
  )
}

export default function PostureSample() {
  return (
    <div className="p-6">
      <PostureFrame />
    </div>
  )
}
