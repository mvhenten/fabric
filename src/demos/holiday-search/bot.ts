// The setup bot. It asks for one thing at a time: dates, group, region, budget and wishes.
// Once the search is set up, any message can change any of them. It only understands a
// few plain phrasings; when it can't read an answer it says so, with an example.
import { type Brief, REGIONS, SITES, WISHES, type Wish, found, nights } from "./data"

export type Step = "dates" | "group" | "region" | "budget" | "wishes"
export const STEPS: Step[] = ["dates", "group", "region", "budget", "wishes"]

export const QUESTIONS: Record<Step, { ask: string; options: string[]; example: string }> = {
  dates: {
    ask: "Hi! I'll set up your holiday search. When do you want to go?",
    options: ["30 Dec – 2 Jan", "27 Mar – 3 Apr", "14 May – 17 May"],
    example: "30 Dec – 2 Jan",
  },
  group: {
    ask: "How many people are coming, and any dogs?",
    options: ["8 people and 1 dog", "6 people", "10 people and 2 dogs"],
    example: "8 people and 1 dog",
  },
  region: {
    ask: `Where would you like to go? I search ${REGIONS.join(", ")}.`,
    options: ["Ardennes or Eifel", "Veluwe", "Anywhere"],
    example: "Ardennes or Eifel",
  },
  budget: {
    ask: "What can the group spend on the house, for the whole stay?",
    options: ["€1,800", "€2,500", "€3,500"],
    example: "€1,800",
  },
  wishes: {
    ask: "Anything the house must have?",
    options: ["Fireplace, walks from the door, a big table and a sauna", "A hot tub", "Nothing special"],
    example: "a fireplace and a sauna",
  },
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
const iso = (date: Date) => date.toISOString().slice(0, 10)
// Today in the sample: 12 December 2026.
const TODAY = Date.UTC(2026, 11, 12)

function dates(text: string): Partial<Brief> | null {
  const match = text.toLowerCase().match(/(\d{1,2})\s*([a-z]{3})?[a-z]*\.?\s*(?:-|–|to|until)\s*(\d{1,2})\s*([a-z]{3})/)
  if (!match) return null
  const [, fromDay, fromMonthName, toDay, toMonthName] = match
  const toMonth = MONTHS.indexOf(toMonthName)
  const fromMonth = fromMonthName ? MONTHS.indexOf(fromMonthName) : toMonth
  if (fromMonth < 0 || toMonth < 0) return null
  let from = Date.UTC(2026, fromMonth, Number(fromDay))
  if (from < TODAY) from = Date.UTC(2027, fromMonth, Number(fromDay))
  let to = Date.UTC(new Date(from).getUTCFullYear(), toMonth, Number(toDay))
  if (to <= from) to = Date.UTC(new Date(from).getUTCFullYear() + 1, toMonth, Number(toDay))
  const stay = (to - from) / 86_400_000
  if (stay < 1 || stay > 28) return null
  return { checkIn: iso(new Date(from)), checkOut: iso(new Date(to)) }
}

const COUNTS: Record<string, number> = { a: 1, one: 1, two: 2, three: 3, no: 0 }
const count = (word: string) => COUNTS[word] ?? Number(word)

function group(text: string, asked: boolean): Partial<Brief> | null {
  const lower = text.toLowerCase()
  const people = lower.match(/(\d+)\s*(?:people|persons|adults|guests|of us)/) ?? (asked ? lower.match(/(\d+)/) : null)
  const dogs = lower.match(/(\d+|a|one|two|three|no)\s*dogs?\b/)
  if (!people && !dogs) return null
  const patch: Partial<Brief> = {}
  if (people && Number(people[1]) > 0 && Number(people[1]) <= 30) patch.people = Number(people[1])
  if (dogs) patch.dogs = count(dogs[1])
  else if (asked) patch.dogs = 0
  return Object.keys(patch).length ? patch : null
}

function region(text: string): Partial<Brief> | null {
  const lower = text.toLowerCase()
  if (/anywhere|everywhere|all of them/.test(lower)) return { regions: [...REGIONS] }
  const regions = REGIONS.filter((name) => lower.includes(name.toLowerCase()) || lower.includes(name.toLowerCase().replace(/s$/, "n")))
  return regions.length ? { regions } : null
}

function budget(text: string, asked: boolean): Partial<Brief> | null {
  const lower = text.toLowerCase()
  const match = lower.match(/€\s*([\d.,]+)|([\d.,]+)\s*(?:euros?|eur)\b/) ?? (asked || lower.includes("budget") ? lower.match(/([\d.,]{3,})/) : null)
  if (!match) return null
  const amount = Number((match[1] ?? match[2]).replace(/[.,]/g, ""))
  return amount >= 100 ? { budget: amount } : null
}

const WISH_WORDS: Record<Wish, RegExp> = {
  fireplace: /fire|stove|hearth/,
  walks: /walk|hike|trail/,
  table: /table/,
  sauna: /sauna/,
  hottub: /hot ?tub|jacuzzi/,
  wifi: /wi-?fi|internet/,
}

// Wishes add to the list; "no sauna" or "drop the hot tub" takes one off.
function wishes(text: string, current: Wish[], asked: boolean): Partial<Brief> | null {
  const lower = text.toLowerCase()
  if (asked && /nothing|no wishes|none/.test(lower)) return { wishes: [] }
  const said = (Object.keys(WISHES) as Wish[]).filter((wish) => WISH_WORDS[wish].test(lower))
  if (said.length === 0) return null
  const removed = said.filter((wish) => new RegExp(`(?:no|without|drop|remove|skip)\\s+(?:the\\s+|a\\s+)?\\S*${WISH_WORDS[wish].source}`).test(lower))
  const added = said.filter((wish) => !removed.includes(wish))
  const base = asked ? [] : current
  return { wishes: [...new Set([...base, ...added])].filter((wish) => !removed.includes(wish)) }
}

// Read one answer. During setup only the current step's question counts; after setup,
// a message can change anything it names.
export function understand(text: string, brief: Brief, step: Step | null): Partial<Brief> | null {
  if (step === "dates") return dates(text)
  if (step === "group") return group(text, true)
  if (step === "region") return region(text)
  if (step === "budget") return budget(text, true)
  if (step === "wishes") return wishes(text, brief.wishes, true)
  const patch = { ...dates(text), ...group(text, false), ...region(text), ...budget(text, false), ...wishes(text, brief.wishes, false) }
  return Object.keys(patch).length ? patch : null
}

const day = (value: string) => new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", timeZone: "UTC" }).format(Date.parse(value))
export const money = (value: number) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value)
export const list = (items: string[]) => new Intl.ListFormat(undefined, { type: "disjunction" }).format(items)
export const listAnd = (items: string[]) => new Intl.ListFormat(undefined, { type: "conjunction" }).format(items)

export const describe = {
  dates: (brief: Brief) => `${day(brief.checkIn)} – ${day(brief.checkOut)}, ${nights(brief)} nights`,
  group: (brief: Brief) =>
    `${brief.people} people${brief.dogs ? `, ${brief.dogs} ${brief.dogs === 1 ? "dog" : "dogs"}` : ""}`,
  region: (brief: Brief) => list(brief.regions),
  budget: (brief: Brief) => `Up to ${money(brief.budget)} for the stay`,
  wishes: (brief: Brief) => (brief.wishes.length ? listAnd(brief.wishes.map((wish) => WISHES[wish].toLowerCase())) : "No wishes"),
}

export const homesFound = (brief: Brief) => {
  const n = found(brief).length
  return n === 1 ? "1 home" : `${n} homes`
}

// The bot's reply to a step it understood, before it asks the next question.
export function confirm(step: Step | null, brief: Brief): string {
  if (step === null) return `Done. ${homesFound(brief)} fit the search now.`
  if (step === "wishes") return `All set. The bots searched ${SITES.length} sites and found ${homesFound(brief)} for you.`
  return `${describe[step](brief)}. Got it.`
}

export function puzzled(step: Step | null): string {
  if (step === null)
    return "I can change the dates, the group, the region, the budget or the wishes. For example: “Make the budget €2,000”."
  return `I didn't get that. Pick an answer below, or type it like “${QUESTIONS[step].example}”.`
}

