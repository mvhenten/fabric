import { PostureFrame } from "./posture"

// The palette as swatches. Switch the site between light and dark to see both modes.
const GROUPS: Record<string, string[]> = {
  Surfaces: ["bg", "surface", "surface2", "line", "line2"],
  Text: ["ink", "dim", "faint"],
  Accent: ["accent", "primary", "on-accent"],
  Status: ["good", "warn", "bad", "live"],
  Charts: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6", "chart-7", "chart-8"],
}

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
        <PostureFrame />
      </section>
    </div>
  )
}
