import { PencilIcon, XIcon } from "lucide-react"
import { type ReactNode, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { cn } from "cn"

// The right-hand panel. It covers one third or two thirds of the page, and the page
// stays visible behind it. Clicking the page behind it closes it, like the close button.
// Only one panel is open at a time, so the caller keeps a single "open panel" state.
export function RightPanel({
  title,
  description,
  width = "third",
  onClose,
  children,
}: {
  title: string
  description?: string
  width?: "third" | "two-thirds"
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div className="absolute inset-0 z-20">
      <button
        type="button"
        aria-label="Close the panel"
        className="absolute inset-0 bg-scrim"
        onClick={onClose}
      />
      <aside
        aria-label={title}
        className={cn(
          "absolute inset-y-0 right-0 flex flex-col gap-4 overflow-y-auto border-l bg-card p-6 shadow-float",
          width === "third" ? "w-full @md:w-1/3 @md:min-w-80" : "w-full @md:w-2/3"
        )}
      >
        <header className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-title">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
            <XIcon />
          </Button>
        </header>
        {children}
      </aside>
    </div>
  )
}

// One section of the panel: data that belongs together, a one-line description,
// and its own edit button. It always opens read-only.
export function PanelSection({
  title,
  description,
  fields,
  onSave,
}: {
  title: string
  description: string
  fields: Record<string, string>
  onSave: (name: string, value: string) => void
}) {
  const [editing, setEditing] = useState(false)
  return (
    <section className="grid gap-3">
      <Separator />
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-label">{title}</h3>
          <p className="text-xs text-faint">{description}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setEditing(!editing)}>
          {editing ? "Done" : <><PencilIcon /> Edit</>}
        </Button>
      </div>
      {editing ? (
        Object.entries(fields).map(([name, value]) => (
          <Field key={name}>
            <FieldLabel htmlFor={`field-${name}`}>{name}</FieldLabel>
            {/* Each field saves on its own when it loses focus (rule 4). */}
            <Input
              id={`field-${name}`}
              defaultValue={value}
              onBlur={(event) => onSave(name, event.target.value)}
            />
            <FieldDescription>Saves as you leave the field.</FieldDescription>
          </Field>
        ))
      ) : (
        <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1 text-sm">
          {Object.entries(fields).map(([name, value]) => (
            <div key={name} className="contents">
              <dt className="text-muted-foreground">{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

const PEOPLE = [
  { id: "1", Name: "Ada Lovelace", Role: "Engineer", Team: "Platform", Email: "ada@example.com" },
  { id: "2", Name: "Grace Hopper", Role: "Architect", Team: "Compilers", Email: "grace@example.com" },
  { id: "3", Name: "Alan Turing", Role: "Researcher", Team: "Theory", Email: "alan@example.com" },
]

export default function RightHandPanelSample() {
  const [people, setPeople] = useState(PEOPLE)
  const [selected, setSelected] = useState<string | null>(null)
  const person = people.find((p) => p.id === selected)
  const save = (name: string, value: string) =>
    setPeople((all) => all.map((p) => (p.id === selected ? { ...p, [name]: value } : p)))
  return (
    <div className="@container relative min-h-[420px] p-6">
      <ul className="grid max-w-md gap-1">
        {people.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setSelected(p.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-3 py-2 text-left hover:bg-card",
                p.id === selected && "bg-card shadow-soft"
              )}
            >
              <span>{p.Name}</span>
              <span className="text-sm text-muted-foreground">{p.Role}</span>
            </button>
          </li>
        ))}
      </ul>
      {person && (
        <RightPanel title={person.Name} description={person.Role} onClose={() => setSelected(null)}>
          <PanelSection
            title="Profile"
            description="How the person shows up to others."
            fields={{ Name: person.Name, Role: person.Role }}
            onSave={save}
          />
          <PanelSection
            title="Work"
            description="Where they work and how to reach them."
            fields={{ Team: person.Team, Email: person.Email }}
            onSave={save}
          />
        </RightPanel>
      )}
    </div>
  )
}
