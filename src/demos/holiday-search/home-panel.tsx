import { StarIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { useState } from "react"

import { RightPanel } from "@/components/shell/RightPanel"
import { cn } from "cn"

import { Facts, Section } from "../agent-sandbox-runtime/parts"
import { money } from "./bot"
import { type Brief, HOMES, MEMBERS, ORIGIN, checks, nights, photoUrl, total, useVotes } from "./data"
import { BudgetPill, CheckIcon, VoteButtons, drive } from "./parts"

// A home in the right-hand panel: its photos, price, key facts, what the bot checked
// against the group's wishes, and the group's votes. The panel only shows data; voting
// is the one thing you do here, and it saves at once.
export function HomePanel({ id, brief, onClose }: { id: string; brief: Brief; onClose: () => void }) {
  const home = HOMES.find((h) => h.id === id)
  const votes = useVotes()
  const [shown, setShown] = useState(0)
  if (!home) return null
  return (
    <RightPanel title={home.name} description={`${home.place}, ${home.region} · on ${home.site}`} onClose={onClose}>
      <div className="grid gap-2">
        <img
          src={photoUrl(home.photos[shown])}
          alt={`${home.name}, photo ${shown + 1} of ${home.photos.length}`}
          className="aspect-[3/2] w-full rounded-lg object-cover"
        />
        <div className="flex gap-2">
          {home.photos.map((photo, i) => (
            <button
              key={photo}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === shown}
              onClick={() => setShown(i)}
              className="w-16 overflow-hidden rounded-md opacity-70 outline-offset-2 aria-pressed:opacity-100 aria-pressed:outline-2 aria-pressed:outline-ring"
            >
              <img src={photoUrl(photo)} alt="" className="aspect-[3/2] w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <Section title="Your vote" description="The group sees your thumbs and your one favourite.">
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
            ["Found on", home.site],
          ]}
        />
      </Section>

      <Section title="Your wishes" description="What the bot read in the listing.">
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

      <Section title="Group votes" description="Who likes it, and whose favourite it is.">
        <ul className="grid gap-1.5 text-sm">
          {MEMBERS.map((member) => {
            const value = votes.votes[home.id]?.[member.id]
            return (
              <li key={member.id} className="flex items-center gap-2">
                <span className="w-16">{member.name}</span>
                {value === 1 ? (
                  <ThumbsUpIcon className="size-4 text-(--fabric-good)" aria-label="Thumb up" />
                ) : value === -1 ? (
                  <ThumbsDownIcon className="size-4 text-(--fabric-bad)" aria-label="Thumb down" />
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
