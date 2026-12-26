import { StarIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"

import { RightPanel } from "@/components/shell/RightPanel"
import { cn } from "cn"

import { Facts, Section } from "../agent-sandbox-runtime/parts"
import { Gallery } from "../gallery"
import { money } from "./bot"
import { type Brief, HOMES, MEMBERS, ORIGIN, checks, gallery, nights, total, useVotes } from "./data"
import { BudgetPill, CheckIcon, SiteLink, VoteButtons, drive } from "./parts"

// A home in the right-hand panel: its pictures, price, key facts, what the bot checked
// against the group's wishes, and the group's votes. The panel only shows data; voting
// is the one thing you do here, and it saves at once.
export function HomePanel({ id, brief, onClose }: { id: string; brief: Brief; onClose: () => void }) {
  const home = HOMES.find((h) => h.id === id)
  const votes = useVotes()
  if (!home) return null
  return (
    <RightPanel title={home.name} description={<>{home.place}, {home.region} · on <SiteLink site={home.site} /></>} onClose={onClose}>
      <Gallery images={gallery(home)} label={home.name} />

      <Section title="Your vote" description="You can mark one home as your favourite.">
        <VoteButtons home={home} />
      </Section>

      <Section title="Price" description={`For ${nights(brief)} nights, cleaning included.`}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-2xl font-title tabular-nums">{money(total(home, brief))}</span>
          <BudgetPill home={home} brief={brief} />
        </div>
        <p className="text-sm text-muted-foreground">
          {money(home.night)} a night, plus {money(home.cleaning)} for cleaning.
        </p>
      </Section>

      <Section title="Key facts" description="As the listing gives them.">
        <Facts
          items={[
            ["Sleeps", home.sleeps],
            ["Bedrooms", home.bedrooms],
            [`Drive from ${ORIGIN}`, drive(home.drive)],
            ["Found on", <SiteLink key="s" site={home.site} />],
          ]}
        />
      </Section>

      <Section title="Your wishes" description="See which preferences this home meets and which details are missing.">
        <ul className="grid gap-2 text-sm">
          {checks(home, brief).map((c) => (
            <li key={c.label} className="flex gap-2">
              <CheckIcon check={c.check} />
              <span>
                <span className="font-label">{c.label}.</span> <span className="text-muted-foreground">{c.note}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="text-sm">{home.verdict}</p>
      </Section>

      <Section title="Group votes">
        <ul className="grid gap-1.5 text-sm">
          {MEMBERS.map((member) => {
            const value = votes.votes[home.id]?.[member.id]
            return (
              <li key={member.id} className="flex items-center gap-2">
                <span className="w-16">{member.name}</span>
                {value === 1 ? (
                  <ThumbsUpIcon className="size-4 text-(--fabric-good)" aria-label="Voted for" />
                ) : value === -1 ? (
                  <ThumbsDownIcon className="size-4 text-(--fabric-bad)" aria-label="Voted against" />
                ) : (
                  <span className="text-faint">No vote</span>
                )}
                {votes.stars[member.id] === home.id && (
                  <StarIcon className={cn("size-4 fill-current text-(--fabric-warn)")} aria-label="Favourite" />
                )}
              </li>
            )
          })}
        </ul>
      </Section>
    </RightPanel>
  )
}
