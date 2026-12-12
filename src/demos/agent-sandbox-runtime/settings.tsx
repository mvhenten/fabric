import { useState } from "react"

import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { type ColorMode, useColorMode } from "@/lib/color-mode"
import { COLOR_THEMES, type ColorTheme } from "@/lib/color-theme"
import { useColorTheme } from "@/lib/use-color-theme"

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

// The Settings layout: categories on the left and the settings on the right. The top
// bar's search finds a setting. Each setting saves the moment it changes; there is no "save all".
export function Settings({ search }: { search: string }) {
  const [colorTheme, setColorTheme] = useColorTheme()
  const [theme, setTheme] = useColorMode()
  const [snapshotEveryTurn, setSnapshotEveryTurn] = useState(true)
  const [keep, setKeep] = useState("14")
  const settings: Setting[] = [
    {
      category: "Appearance",
      label: "Theme",
      help: "Fabric, Normandy or Santorini, independent of the light or dark mode.",
      control: (
        <Choice
          id="color-theme"
          value={colorTheme}
          items={Object.fromEntries(COLOR_THEMES.map((theme) => [theme.value, theme.label]))}
          onChange={(value) => setColorTheme(value as ColorTheme)}
        />
      ),
    },
    {
      category: "Appearance",
      label: "Mode",
      help: "Light, dark, or the same as your system.",
      control: (
        <Choice
          id="theme"
          value={theme}
          items={{ auto: "Match the system", light: "Light", dark: "Dark" }}
          onChange={(value) => setTheme(value as ColorMode)}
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
      help: "Older snapshots are deleted every night. Each box keeps its newest one.",
      control: <Choice id="keep-snapshots-for" value={keep} items={{ "7": "7 days", "14": "14 days", "30": "30 days" }} onChange={setKeep} />,
    },
    {
      category: "Hosts",
      label: "Start new boxes on draining hosts",
      help: "Off for every fleet. A draining host waits for its boxes to end, then updates.",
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
            className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-card/70 hover:text-foreground"
          >
            {category}
          </a>
        ))}
      </nav>
      <div className="grid max-w-2xl content-start gap-6">
        {shown.length === 0 && <p className="text-sm text-muted-foreground">No setting matches “{search}”.</p>}
        {categories
          .filter((category) => shown.some((s) => s.category === category))
          .map((category) => (
            <section key={category} id={`settings-${category.toLowerCase()}`} className="grid gap-1 rounded-lg bg-card p-5 shadow-soft">
              <h2 className="mb-2 font-label">{category}</h2>
              {shown
                .filter((s) => s.category === category)
                .map((s) => {
                  const id = s.label.toLowerCase().replace(/\W+/g, "-")
                  return (
                    <div key={s.label} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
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
