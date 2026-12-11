import { SearchIcon } from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { cn } from "cn"

type Theme = "auto" | "light" | "dark"

// The site and this demo share one theme choice, stored the way Starlight stores it.
export function applyTheme(theme: Theme) {
  localStorage.setItem("starlight-theme", theme === "auto" ? "" : theme)
  const dark = theme === "dark" || (theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.dataset.theme = dark ? "dark" : "light"
}
const storedTheme = (): Theme => (localStorage.getItem("starlight-theme") as Theme | null) || "auto"

type Setting = { category: string; label: string; help: string; control: React.ReactNode }

function Choice({ id, value, items, onChange }: { id: string; value: string; items: Record<string, string>; onChange: (value: string) => void }) {
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(String(next))}>
      <SelectTrigger id={id} className="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([key, label]) => (
          <SelectItem key={key} value={key}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

// The Settings layout: categories on the left, the settings on the right, and a search
// that finds a setting. Each setting saves the moment it changes; there is no "save all".
export function Settings() {
  const [theme, setTheme] = useState<Theme>(storedTheme)
  const [snapshotEveryTurn, setSnapshotEveryTurn] = useState(true)
  const [keep, setKeep] = useState("14")
  const [search, setSearch] = useState("")
  const settings: Setting[] = [
    {
      category: "Appearance",
      label: "Theme",
      help: "Light, dark, or the same as your system.",
      control: (
        <Choice
          id="theme"
          value={theme}
          items={{ auto: "Same as system", light: "Light", dark: "Dark" }}
          onChange={(value) => {
            setTheme(value as Theme)
            applyTheme(value as Theme)
          }}
        />
      ),
    },
    {
      category: "Snapshots",
      label: "Snapshot at the end of every turn",
      help: "Lets you restore a box to any turn. Each snapshot uses disk on its host.",
      control: <Switch id="snapshot-at-the-end-of-every-turn" checked={snapshotEveryTurn} onCheckedChange={setSnapshotEveryTurn} />,
    },
    {
      category: "Snapshots",
      label: "Keep snapshots for",
      help: "Older snapshots are deleted every night. The newest one of each box always stays.",
      control: <Choice id="keep-snapshots-for" value={keep} items={{ "7": "7 days", "14": "14 days", "30": "30 days" }} onChange={setKeep} />,
    },
    {
      category: "Hosts",
      label: "Start new boxes on draining hosts",
      help: "Turned off for every fleet: a draining host waits for its boxes to end before it updates.",
      control: <Switch id="start-new-boxes-on-draining-hosts" checked={false} disabled />,
    },
  ]
  const needle = search.trim().toLowerCase()
  const shown = settings.filter((s) => needle === "" || `${s.category} ${s.label} ${s.help}`.toLowerCase().includes(needle))
  const categories = [...new Set(settings.map((s) => s.category))]
  return (
    <div className="grid gap-6 @3xl:grid-cols-[12rem_1fr]">
      <nav aria-label="Setting categories" className="grid content-start gap-1">
        {categories.map((category) => (
          <a
            key={category}
            href={`#settings-${category.toLowerCase()}`}
            className="rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground"
          >
            {category}
          </a>
        ))}
      </nav>
      <div className="grid max-w-2xl content-start gap-6">
        <div className="relative max-w-xs">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search settings" placeholder="Search settings" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {shown.length === 0 && <p className="text-sm text-muted-foreground">No setting matches “{search}”.</p>}
        {categories
          .filter((category) => shown.some((s) => s.category === category))
          .map((category) => (
            <section key={category} id={`settings-${category.toLowerCase()}`} className="grid gap-1 rounded-xl bg-card p-5 shadow-soft">
              <h2 className="mb-2 font-label">{category}</h2>
              {shown
                .filter((s) => s.category === category)
                .map((s, i) => {
                  const id = s.label.toLowerCase().replace(/\W+/g, "-")
                  return (
                    <div key={s.label} className={cn("flex flex-wrap items-center gap-x-6 gap-y-2 py-3", i > 0 && "border-t")}>
                      <div className="min-w-0 flex-1">
                        <Label htmlFor={id}>{s.label}</Label>
                        <p className="text-xs text-muted-foreground">{s.help}</p>
                      </div>
                      {s.control}
                    </div>
                  )
                })}
            </section>
          ))}
      </div>
    </div>
  )
}
