import { CalendarDaysIcon, InboxIcon, SettingsIcon } from "lucide-react"

// The palette as swatches. Switch the site between light and dark to see both modes.
const GROUPS: Record<string, string[]> = {
  Surfaces: ["bg", "surface", "surface2", "line", "line2"],
  Text: ["ink", "dim", "faint"],
  Accent: ["accent", "primary", "on-accent"],
  Status: ["good", "warn", "bad", "live"],
  Charts: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6", "chart-7", "chart-8"],
}

const SECTIONS = [
  { label: "Inbox", icon: InboxIcon },
  { label: "Calendar", icon: CalendarDaysIcon },
  { label: "Settings", icon: SettingsIcon },
]

export default function TokensSample() {
  return (
    <div className="grid gap-5 p-6">
      {Object.entries(GROUPS).map(([group, names]) => (
        <section key={group} className="grid gap-2">
          <h3 className="text-xs tracking-label text-faint uppercase">{group}</h3>
          <div className="flex flex-wrap gap-3">
            {names.map((name) => (
              <div key={name} className="grid w-24 gap-1">
                <span className="h-12 rounded-md border" style={{ background: `var(--fabric-${name})` }} />
                <code className="text-xs">--fabric-{name}</code>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="grid gap-2">
        <h3 className="text-xs tracking-label text-faint uppercase">Type</h3>
        <p className="text-2xl font-title">Title, sans 300</p>
        <p className="text-body">Body, sans 15px on a 1.7 line height.</p>
        <p className="text-dense text-muted-foreground">Dense, 13px for tables and meta text.</p>
        <code className="font-mono text-sm">Mono, JetBrains Mono</code>
      </section>
      <section className="grid gap-2">
        <h3 className="text-xs tracking-label text-faint uppercase">Radius and shadow</h3>
        <div className="flex flex-wrap gap-3">
          {["rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl"].map((radius) => (
            <div key={radius} className={`grid size-20 place-content-center bg-card text-xs shadow-soft ${radius}`}>
              {radius}
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-2">
        <h3 className="text-xs tracking-label text-faint uppercase">Posture and safe area</h3>
        <p className="text-dense text-muted-foreground">
          The <code>desktop:</code> variant follows the window, not this frame. A wide window with a mouse gets the
          sidebar. A phone, or a tablet held upright, gets the tab bar, however wide it is.
        </p>
        {/* safe-area-frame keeps the content clear of the notch and the home bar on a home screen app. */}
        <div className="safe-area-frame relative flex h-56 overflow-hidden rounded-xl border bg-background">
          <nav aria-label="Sidebar" className="hidden w-40 shrink-0 flex-col gap-1 border-r p-3 desktop:flex">
            {SECTIONS.map((s) => (
              <span key={s.label} className="flex h-8 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground">
                <s.icon className="size-4" aria-hidden="true" /> {s.label}
              </span>
            ))}
          </nav>
          <div className="grid flex-1 content-start gap-1 p-4 pb-20 desktop:pb-4">
            <p className="text-sm font-medium">
              <span className="desktop:hidden">Phone layout</span>
              <span className="hidden desktop:inline">Desktop layout</span>
            </p>
            <p className="text-dense text-muted-foreground">
              <span className="desktop:hidden">A tab bar replaces the sidebar.</span>
              <span className="hidden desktop:inline">The sidebar sits beside the content.</span>
            </p>
          </div>
          <nav aria-label="Tab bar" className="absolute inset-x-3 bottom-3 flex justify-around rounded-lg bg-card p-1 shadow-float desktop:hidden">
            {SECTIONS.map((s) => (
              <span key={s.label} className="flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] text-muted-foreground">
                <s.icon className="size-5" aria-hidden="true" /> {s.label}
              </span>
            ))}
          </nav>
        </div>
      </section>
    </div>
  )
}
