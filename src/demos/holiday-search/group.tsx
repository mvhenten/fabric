import { CheckIcon, CopyIcon, StarIcon } from "lucide-react"
import { useState } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { CopyLabel } from "@/components/ui/copy-value"
import { Input } from "@/components/ui/input"
import { cn } from "cn"

import { ItemLink } from "../item-link"
import { Section, navigate } from "../agent-sandbox-runtime/parts"
import { listAnd, money } from "./bot"
import { type Brief, HOMES, MEMBERS, YOU, found, photoUrl, score, total, useVotes } from "./data"
import { VoteButtons } from "./parts"

// The Group section: the homes the group voted on, best first, who voted which way and
// whose favourite each is, and a link to share the search.
export function Group({ brief, selected }: { brief: Brief; selected: string | null }) {
  const votes = useVotes()
  const inSearch = new Set(found(brief).map((home) => home.id))
  const ranked = HOMES.filter((home) => inSearch.has(home.id) && (votes.votes[home.id] || Object.values(votes.stars).includes(home.id)))
    .map((home) => ({ home, score: score(votes, home.id), stars: MEMBERS.filter((m) => votes.stars[m.id] === home.id) }))
    .sort((a, b) => b.score - a.score || b.stars.length - a.stars.length)
  const voted = MEMBERS.filter((m) => Object.values(votes.votes).some((v) => v[m.id]))
  const youVoted = voted.some((m) => m.id === YOU)
  const name = (id: string) => MEMBERS.find((m) => m.id === id)!.name

  return (
    <div className="grid gap-8 @5xl:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-label="Votes" className="grid content-start gap-3">
        <div>
          <h1 className="text-base font-title">Group votes</h1>
          <p className="text-xs text-muted-foreground">
            {voted.length} of {MEMBERS.length} people have voted.{" "}
            {youVoted ? "You've voted." : "Open Homes to vote on the listings."}
          </p>
        </div>
        <ol className="grid gap-2">
          {ranked.map(({ home, score: value, stars }, i) => {
            const given = votes.votes[home.id] ?? {}
            const up = Object.keys(given).filter((id) => given[id] === 1).map(name)
            const down = Object.keys(given).filter((id) => given[id] === -1).map(name)
            return (
              <li
                key={home.id}
                className={cn("relative flex items-center gap-3 rounded-lg bg-card p-3 shadow-xs", home.id === selected && "ring-2 ring-ring")}
              >
                <span className="w-5 text-right text-sm text-faint tabular-nums">{i + 1}</span>
                <img src={photoUrl(home.photos[0])} alt="" className="hidden aspect-[3/2] w-20 rounded-md object-cover @md:block" />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <button
                    type="button"
                    className="truncate text-left font-label after:absolute after:inset-0 hover:underline focus-visible:outline-none after:focus-visible:rounded-lg after:focus-visible:ring-2 after:focus-visible:ring-ring"
                    onClick={() => navigate({ home: home.id }, true)}
                  >
                    {home.name}
                  </button>
                  <p className="truncate text-xs text-muted-foreground">
                    {home.place} · {money(total(home, brief))} · {home.site}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {up.length > 0 && <>Up: {listAnd(up)}. </>}
                    {down.length > 0 && <>Down: {listAnd(down)}. </>}
                    {stars.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <StarIcon className="size-3 fill-current text-(--fabric-warn)" aria-hidden="true" />
                        Favourite of {listAnd(stars.map((m) => m.name))}.
                      </span>
                    )}
                  </p>
                </div>
                <div className="relative z-10">
                  <VoteButtons home={home} compact />
                </div>
                <span className="sr-only">Score {value}</span>
              </li>
            )
          })}
        </ol>
      </section>
      <aside className="grid content-start gap-2">
        <Share />
        <Section title="The group" description="Each person's favourite.">
          <ul className="grid gap-2 text-sm">
            {MEMBERS.map((member) => {
              const favourite = HOMES.find((home) => home.id === votes.stars[member.id])
              return (
                <li key={member.id} className="flex items-center gap-3">
                  <Avatar size="sm">
                    <AvatarFallback>{member.name[0]}</AvatarFallback>
                  </Avatar>
                  <span className="w-12">{member.name}</span>
                  <span className={cn("min-w-0 truncate", !favourite && "text-faint")}>
                    {favourite ? <ItemLink to={{ section: "group", home: favourite.id }}>{favourite.name}</ItemLink> : "No favourite yet"}
                  </span>
                </li>
              )
            })}
          </ul>
        </Section>
      </aside>
    </div>
  )
}

// A link to the search's homes for the group chat. The top bar's Share copies the page
// exactly as you see it instead.
function Share() {
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}${window.location.pathname}?section=homes`
  return (
    <Section title="Share the Homes view" description="This link opens Homes with the default search.">
      <div className="flex gap-2">
        <Input readOnly aria-label="Link to the Homes view" value={link} onFocus={(event) => event.target.select()} />
        <Button
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(link)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />} <CopyLabel copied={copied} />
        </Button>
      </div>
    </Section>
  )
}
