import { CircleCheckIcon, CircleHelpIcon, CircleXIcon, StarIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "cn"

import { useUrl } from "../agent-sandbox-runtime/parts"
import { ItemLink } from "../item-link"
import { type Brief, type Home, YOU, score, star, total, useVotes, vote } from "./data"
import { money } from "./bot"

// Your thumbs and star on one home. Each tap saves at once; a second tap takes it back.
export function VoteButtons({ home, compact = false }: { home: Home; compact?: boolean }) {
  const votes = useVotes()
  const mine = votes.votes[home.id]?.[YOU]
  const starred = votes.stars[YOU] === home.id
  const size = compact ? "icon-sm" : "icon"
  return (
    <div className="flex items-center gap-1">
      <Button
        variant={mine === 1 ? "default" : "ghost"}
        size={size}
        aria-pressed={mine === 1}
        aria-label={`Vote for ${home.name}`}
        onClick={() => vote(home.id, 1)}
      >
        <ThumbsUpIcon />
      </Button>
      <Button
        variant={mine === -1 ? "default" : "ghost"}
        size={size}
        aria-pressed={mine === -1}
        aria-label={`Vote against ${home.name}`}
        onClick={() => vote(home.id, -1)}
      >
        <ThumbsDownIcon />
      </Button>
      <Button
        variant="ghost"
        size={size}
        aria-pressed={starred}
        aria-label={`Star ${home.name} as my favourite`}
        onClick={() => star(home.id)}
      >
        <StarIcon className={cn(starred && "fill-current text-(--fabric-warn)")} />
      </Button>
      <Score id={home.id} />
    </div>
  )
}

// The group's score on a home: thumbs up minus thumbs down.
export function Score({ id, className }: { id: string; className?: string }) {
  const value = score(useVotes(), id)
  return (
    <span className={cn("min-w-8 text-sm tabular-nums", value > 0 && "text-(--fabric-good)", value < 0 && "text-(--fabric-bad)", className)}>
      <span className="sr-only">Group score </span>
      {value > 0 ? `+${value}` : value}
    </span>
  )
}

const ICONS = {
  Met: <CircleCheckIcon className="size-4 shrink-0 text-(--fabric-good)" aria-label="Met" />,
  Missed: <CircleXIcon className="size-4 shrink-0 text-(--fabric-bad)" aria-label="Missed" />,
  Unknown: <CircleHelpIcon className="size-4 shrink-0 text-faint" aria-label="Not stated" />,
}
export const CheckIcon = ({ check }: { check: keyof typeof ICONS }) => ICONS[check]

// Whether the total for the stay fits the budget, as a pastel pill.
export function BudgetPill({ home, brief }: { home: Home; brief: Brief }) {
  const gap = brief.budget - total(home, brief)
  return (
    <span
      className={cn(
        "tint inline-flex rounded-md px-2 py-0.5 text-xs whitespace-nowrap",
        gap >= 0 ? "[--c:var(--fabric-good)]" : "[--c:var(--fabric-warn)]"
      )}
    >
      {gap === 0 ? "Right on budget" : gap > 0 ? `${money(gap)} under budget` : `${money(-gap)} over budget`}
    </span>
  )
}

// A listing site has no page here, so it links to its homes, in the view the user is on.
export function SiteLink({ site }: { site: string }) {
  const view = useUrl().get("view")
  return <ItemLink to={{ section: "homes", ...(view && { view }), site }}>{site}</ItemLink>
}

export const drive = (minutes: number) => `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`
