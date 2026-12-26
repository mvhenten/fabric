import { PERSONAS } from "./data"
import { SessionLink } from "./links"
import { ReadSection, StateLabel, useHarness } from "./parts"

// The right-hand panel for one persona: what it does, and the sessions that run it.
export function PersonaPanel({ persona }: { persona: keyof typeof PERSONAS }) {
  const { sessions } = useHarness()
  const running = sessions.filter((s) => s.persona === persona)
  return (
    <>
      <ReadSection title="What it does">
        <p className="text-sm">{PERSONAS[persona]}</p>
      </ReadSection>
      <ReadSection title="Sessions" description="Every session that runs this persona.">
        {running.length === 0 && <p className="text-sm text-muted-foreground">No session runs it right now.</p>}
        <ul className="grid gap-2 text-sm">
          {running.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <StateLabel state={s.state} />
              <SessionLink id={s.id}>{s.title}</SessionLink>
            </li>
          ))}
        </ul>
      </ReadSection>
    </>
  )
}
