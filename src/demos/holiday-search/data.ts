// Sample data for the holiday home search: the group, the search the bot sets up, the homes
// the bots found on several sites, and the group's votes. No backend: a pretend server
// searches, filters, sorts and pages, and the votes live in a small store in the tab.
import { useSyncExternalStore } from "react"

export const REGIONS = ["Ardennes", "Eifel", "Veluwe", "Sauerland"] as const
export type Region = (typeof REGIONS)[number]

export const WISHES = {
  fireplace: "Fireplace",
  walks: "Walks from the door",
  table: "Big table",
  sauna: "Sauna",
  hottub: "Hot tub",
  wifi: "Good wifi",
} as const
export type Wish = keyof typeof WISHES
type Check = "Met" | "Missed" | "Unknown"

export type Brief = {
  checkIn: string
  checkOut: string
  people: number
  dogs: number
  regions: Region[]
  budget: number
  wishes: Wish[]
}

export const FIRST_BRIEF: Brief = {
  checkIn: "2026-12-30",
  checkOut: "2027-01-02",
  people: 8,
  dogs: 1,
  regions: ["Ardennes", "Eifel"],
  budget: 1800,
  wishes: ["fireplace", "walks", "table", "sauna"],
}

export const ORIGIN = "Utrecht"

export type Member = { id: string; name: string }
export const YOU = "you"
export const MEMBERS: Member[] = [
  { id: YOU, name: "You" },
  { id: "anna", name: "Anna" },
  { id: "bram", name: "Bram" },
  { id: "chris", name: "Chris" },
  { id: "dewi", name: "Dewi" },
  { id: "eva", name: "Eva" },
  { id: "femke", name: "Femke" },
  { id: "gijs", name: "Gijs" },
]

export type Home = {
  id: string
  name: string
  place: string
  region: Region
  site: string
  photos: Photo[]
  night: number
  cleaning: number
  sleeps: number
  bedrooms: number
  drive: number
  dog: [Check, string]
  checks: Partial<Record<Wish, [Check, string]>>
  verdict: string
}

// The pictures are our own drawings: one of the house, then the rooms and walks it has.
export type Photo = { src: string; alt: string }
const ALT: Record<string, string> = {
  house: "The house from outside",
  hearth: "The living room and its fire",
  table: "The dining table",
  bedroom: "A bedroom",
  sauna: "The sauna",
  walk: "A walk from the door",
}
const art = (...names: string[]): Photo[] =>
  names.map((name) => ({ src: `/demos/holiday-search/art/${name}.svg`, alt: ALT[name.split("-")[0]] }))

const DOGS_OK: [Check, string] = ["Met", "Dogs welcome, €10 a night."]
const NO_DOGS: [Check, string] = ["Missed", "No pets allowed."]

export const HOMES: Home[] = [
  {
    id: "chalet-lande",
    name: "Chalet de la Haute Lande",
    place: "Sart-Lambert",
    region: "Ardennes",
    site: "Gîtes du Bois",
    photos: art("house-haute-lande", "hearth-warm", "table-warm", "bedroom-warm", "walk-snow"),
    night: 420,
    cleaning: 120,
    sleeps: 9,
    bedrooms: 4,
    drive: 205,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Wood stove in the living room, logs included."],
      walks: ["Met", "Trails onto the high moor start at the gate."],
      table: ["Met", "Oak table for ten."],
      sauna: ["Missed", "No sauna listed."],
      wifi: ["Met", "Fibre wifi."],
    },
    verdict: "A warm wooden chalet at the edge of the moor. Quiet, and snow is likely at New Year.",
  },
  {
    id: "ferme-roches",
    name: "La Ferme aux Roches",
    place: "Rocheval",
    region: "Ardennes",
    site: "Valley Stays",
    photos: art("house-ferme-roches", "hearth-warm", "table-warm", "sauna-wood", "bedroom-warm", "walk-forest"),
    night: 530,
    cleaning: 180,
    sleeps: 12,
    bedrooms: 6,
    drive: 190,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Open fire in the old barn room."],
      walks: ["Met", "A river path starts at the garden gate."],
      table: ["Met", "Table for 14 in the barn room."],
      sauna: ["Met", "Barrel sauna in the garden."],
      hottub: ["Missed", "No hot tub."],
    },
    verdict: "A big stone farm with room to spare. Every wish is met, and it is still under budget.",
  },
  {
    id: "cabane-meandre",
    name: "Cabane du Méandre",
    place: "Vallonbrume",
    region: "Ardennes",
    site: "Hutfinder",
    photos: art("house-cabane", "hearth-light", "bedroom-light", "walk-forest"),
    night: 330,
    cleaning: 90,
    sleeps: 8,
    bedrooms: 3,
    drive: 230,
    dog: NO_DOGS,
    checks: {
      fireplace: ["Met", "Cast-iron stove."],
      walks: ["Met", "Forest walks above the river bend."],
      sauna: ["Missed", "No sauna."],
    },
    verdict: "Cheap and pretty, but it takes no dogs and the bedrooms are small.",
  },
  {
    id: "chateau-mirebois",
    name: "Aile du Château de Mirebois",
    place: "Mirebois",
    region: "Ardennes",
    site: "Cottage Club",
    photos: art("house-chateau", "hearth-warm", "table-warm", "sauna-wood", "bedroom-warm", "walk-forest"),
    night: 760,
    cleaning: 250,
    sleeps: 14,
    bedrooms: 7,
    drive: 215,
    dog: ["Missed", "Dogs are not allowed in the castle."],
    checks: {
      fireplace: ["Met", "Two marble fireplaces."],
      walks: ["Met", "Castle grounds and forest trails."],
      table: ["Met", "Banquet table for 16."],
      sauna: ["Met", "Sauna in the cellar."],
    },
    verdict: "A wing of an old castle. Over budget, and the dog would have to stay home.",
  },
  {
    id: "maison-vieille-ville",
    name: "Maison de la Vieille Ville",
    place: "Chêneroux",
    region: "Ardennes",
    site: "Gîtes du Bois",
    photos: art("house-vieille-ville", "table-light", "bedroom-light", "walk-heath"),
    night: 390,
    cleaning: 110,
    sleeps: 8,
    bedrooms: 4,
    drive: 185,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Missed", "Central heating, no fireplace."],
      walks: ["Met", "Walks start in the old town."],
      table: ["Met", "Table for eight in the kitchen."],
      sauna: ["Missed", "No sauna."],
      wifi: ["Met", "Wifi in every room."],
    },
    verdict: "A town house on the old square. Great for New Year's Eve out, less cosy in.",
  },
  {
    id: "villa-sapins",
    name: "Villa Les Sapins",
    place: "Hautepierre",
    region: "Ardennes",
    site: "Cottage Club",
    photos: art("house-sapins", "hearth-light", "table-light", "sauna-wood", "bedroom-light"),
    night: 520,
    cleaning: 160,
    sleeps: 10,
    bedrooms: 5,
    drive: 170,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Gas fire in the lounge."],
      table: ["Met", "Table for twelve."],
      sauna: ["Met", "Infrared sauna."],
      hottub: ["Met", "Hot tub on the terrace."],
    },
    verdict: "Comfortable and close. The listing doesn't say whether you can walk from the door.",
  },
  {
    id: "gite-lesseval",
    name: "Gîte du Lesseval",
    place: "Lesseval",
    region: "Ardennes",
    site: "Valley Stays",
    photos: art("house-lesseval", "hearth-warm", "bedroom-warm", "walk-forest"),
    night: 330,
    cleaning: 95,
    sleeps: 8,
    bedrooms: 4,
    drive: 200,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Open fireplace."],
      walks: ["Met", "The caves walk starts 200 m away."],
      sauna: ["Missed", "No sauna."],
    },
    verdict: "A simple cottage for a low price. It doesn't mention the size of the table.",
  },
  {
    id: "moulin-bois",
    name: "Le Moulin du Bois",
    place: "Fagnebourg",
    region: "Ardennes",
    site: "Gîtes du Bois",
    photos: art("house-moulin", "hearth-warm", "table-warm", "bedroom-warm", "walk-forest"),
    night: 480,
    cleaning: 140,
    sleeps: 10,
    bedrooms: 5,
    drive: 240,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Wood stove by the old mill wheel."],
      walks: ["Met", "The valley trail runs past."],
      table: ["Met", "Long farm table for twelve."],
    },
    verdict: "An old water mill deep in the woods. The longest drive on the list.",
  },
  {
    id: "petite-maison",
    name: "La Petite Maison",
    place: "Bois-Clairmont",
    region: "Ardennes",
    site: "Hutfinder",
    photos: art("house-petite", "hearth-light", "bedroom-light", "walk-heath"),
    night: 280,
    cleaning: 70,
    sleeps: 6,
    bedrooms: 3,
    drive: 195,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Small wood stove."],
      walks: ["Met", "Walks up the valley."],
    },
    verdict: "Lovely, but it sleeps six.",
  },
  {
    id: "alte-kapelle",
    name: "Alte Kapelle Tannenrode",
    place: "Tannenrode",
    region: "Eifel",
    site: "Haus & Hof",
    photos: art("house-kapelle", "hearth-warm", "table-warm", "bedroom-warm", "walk-snow"),
    night: 460,
    cleaning: 130,
    sleeps: 8,
    bedrooms: 4,
    drive: 175,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Tiled stove in the nave."],
      walks: ["Met", "Trails into the valley."],
      table: ["Met", "Table for ten under the old rafters."],
      sauna: ["Missed", "No sauna."],
      wifi: ["Missed", "The host says the wifi is weak."],
    },
    verdict: "A chapel made into a home. Unusual and cosy, with a short drive.",
  },
  {
    id: "seehof",
    name: "Seehof am Lindensee",
    place: "Lindenwald",
    region: "Eifel",
    site: "Moorland Homes",
    photos: art("house-seehof", "hearth-light", "table-light", "sauna-wood", "bedroom-light", "walk-lake"),
    night: 620,
    cleaning: 200,
    sleeps: 12,
    bedrooms: 6,
    drive: 180,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Open fire."],
      walks: ["Met", "The lake path starts at the farm."],
      table: ["Met", "Table for twelve."],
      sauna: ["Met", "Finnish sauna."],
      hottub: ["Met", "Hot tub with a lake view."],
    },
    verdict: "Everything on the list and a lake view, at the top of the budget.",
  },
  {
    id: "kraterblick",
    name: "Haus Kraterblick",
    place: "Kraterbach",
    region: "Eifel",
    site: "Haus & Hof",
    photos: art("house-kraterblick", "sauna-wood", "bedroom-light", "walk-lake"),
    night: 400,
    cleaning: 120,
    sleeps: 9,
    bedrooms: 4,
    drive: 225,
    dog: DOGS_OK,
    checks: {
      walks: ["Met", "Around three crater lakes."],
      sauna: ["Met", "Sauna in the basement."],
    },
    verdict: "Near the crater lakes. The listing says nothing about a fireplace or the table.",
  },
  {
    id: "forsthaus",
    name: "Forsthaus Eichengrund",
    place: "Eichengrund",
    region: "Eifel",
    site: "Moorland Homes",
    photos: art("house-forsthaus", "hearth-warm", "table-warm", "bedroom-warm", "walk-snow"),
    night: 510,
    cleaning: 150,
    sleeps: 10,
    bedrooms: 5,
    drive: 190,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Big open hearth."],
      walks: ["Met", "Straight into the national park."],
      table: ["Met", "Table for ten."],
      sauna: ["Missed", "No sauna."],
      hottub: ["Missed", "No hot tub."],
    },
    verdict: "An old forester's house at the edge of the national park.",
  },
  {
    id: "vulkanblick",
    name: "Ferienhaus Vulkanblick",
    place: "Aschenfeld",
    region: "Eifel",
    site: "Haus & Hof",
    photos: art("house-vulkan", "table-light", "sauna-wood", "bedroom-light", "walk-heath"),
    night: 370,
    cleaning: 100,
    sleeps: 8,
    bedrooms: 4,
    drive: 235,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Missed", "No fireplace."],
      walks: ["Met", "The volcano trail passes the house."],
      table: ["Met", "Table for eight."],
      sauna: ["Met", "Sauna in the garden house."],
    },
    verdict: "Modern and bright, with a sauna but no fire.",
  },
  {
    id: "winzerhaus",
    name: "Winzerhäuschen am Rebhang",
    place: "Rebbach",
    region: "Eifel",
    site: "Haus & Hof",
    photos: art("house-winzer", "bedroom-light", "walk-heath"),
    night: 300,
    cleaning: 80,
    sleeps: 6,
    bedrooms: 3,
    drive: 200,
    dog: DOGS_OK,
    checks: { walks: ["Met", "The red wine trail starts behind the house."] },
    verdict: "A wine grower's cottage. Too small for eight.",
  },
  {
    id: "boshuis",
    name: "Boshuis De Uilenhoek",
    place: "Uilenveld",
    region: "Veluwe",
    site: "Hutfinder",
    photos: art("house-boshuis", "hearth-warm", "table-warm", "bedroom-warm", "walk-forest"),
    night: 440,
    cleaning: 120,
    sleeps: 8,
    bedrooms: 4,
    drive: 60,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Wood stove."],
      walks: ["Met", "Forest and heath from the door."],
      table: ["Met", "Table for ten."],
      sauna: ["Missed", "No sauna."],
    },
    verdict: "An hour from home, deep in the forest.",
  },
  {
    id: "schaapskooi",
    name: "De Schaapskooi",
    place: "Heideloo",
    region: "Veluwe",
    site: "Cottage Club",
    photos: art("house-schaapskooi", "hearth-warm", "table-warm", "sauna-wood", "bedroom-warm", "walk-heath"),
    night: 490,
    cleaning: 140,
    sleeps: 10,
    bedrooms: 5,
    drive: 45,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Open fire."],
      walks: ["Met", "On the edge of the heath."],
      table: ["Met", "Table for twelve."],
      sauna: ["Met", "Sauna in the old stable."],
    },
    verdict: "A sheep barn turned holiday home, close to home.",
  },
  {
    id: "berghuette",
    name: "Berghütte Schneekopf",
    place: "Schneekopf",
    region: "Sauerland",
    site: "Haus & Hof",
    photos: art("house-berghut", "hearth-light", "table-light", "sauna-wood", "bedroom-light", "walk-snow"),
    night: 560,
    cleaning: 160,
    sleeps: 10,
    bedrooms: 5,
    drive: 210,
    dog: DOGS_OK,
    checks: {
      fireplace: ["Met", "Tiled stove."],
      walks: ["Met", "Ski slopes and trails nearby."],
      table: ["Met", "Table for ten."],
      sauna: ["Met", "Sauna."],
    },
    verdict: "A mountain hut close to the ski slopes.",
  },
]

export const SITES = [...new Set(HOMES.map((home) => home.site))].sort()

const DAY = 86_400_000
export const nights = (brief: Brief) => Math.round((Date.parse(brief.checkOut) - Date.parse(brief.checkIn)) / DAY)
export const total = (home: Home, brief: Brief) => home.night * nights(brief) + home.cleaning

// What the bot checked against each thing the group asked for, the dog included.
export function checks(home: Home, brief: Brief): Array<{ label: string; check: Check; note: string }> {
  const asked = brief.wishes.map((wish) => {
    const [check, note] = home.checks[wish] ?? ["Unknown", "The listing doesn't say."]
    return { label: WISHES[wish], check, note }
  })
  return brief.dogs > 0 ? [{ label: "Dogs welcome", check: home.dog[0], note: home.dog[1] }, ...asked] : asked
}
export const met = (home: Home, brief: Brief) => checks(home, brief).filter((c) => c.check === "Met").length

// The group's votes: each member gives a home a thumb up or down, and stars one favourite.
type Votes = { votes: Record<string, Record<string, 1 | -1>>; stars: Record<string, string> }
let state: Votes = {
  votes: {
    "ferme-roches": { anna: 1, bram: 1, chris: 1, eva: 1, femke: -1 },
    "chalet-lande": { anna: 1, bram: 1, dewi: 1, gijs: 1 },
    "alte-kapelle": { chris: 1, dewi: 1, eva: 1, gijs: -1 },
    "seehof": { femke: 1, gijs: 1, anna: -1 },
    "chateau-mirebois": { bram: 1, chris: -1, dewi: -1, eva: -1 },
    "villa-sapins": { eva: 1, femke: 1 },
    "moulin-bois": { gijs: 1 },
    "cabane-meandre": { anna: -1 },
  },
  stars: {
    anna: "ferme-roches",
    bram: "chalet-lande",
    chris: "alte-kapelle",
    dewi: "chalet-lande",
    eva: "ferme-roches",
    femke: "villa-sapins",
    gijs: "seehof",
  },
}
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const set = (next: Votes) => {
  state = next
  for (const listener of listeners) listener()
}
export const useVotes = () => useSyncExternalStore(subscribe, () => state)
export const score = (votes: Votes, id: string) => Object.values(votes.votes[id] ?? {}).reduce<number>((sum, v) => sum + v, 0)

// A tap on the thumb you already gave takes your vote back. Each tap saves at once.
export function vote(id: string, value: 1 | -1) {
  const { [YOU]: mine, ...others } = state.votes[id] ?? {}
  set({ ...state, votes: { ...state.votes, [id]: mine === value ? others : { ...others, [YOU]: value } } })
}
export function star(id: string) {
  const { [YOU]: mine, ...others } = state.stars
  set({ ...state, stars: mine === id ? others : { ...others, [YOU]: id } })
}

export type Facet = "site" | "region" | "budget"
export type HomeQuery = {
  brief: Brief
  search: string
  site: string[]
  region: string[]
  budget: string[]
  sort: string
  desc: boolean
  page: number
  pageSize: number
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const fitsBudget = (home: Home, brief: Brief) => (total(home, brief) <= brief.budget ? "Within budget" : "Over budget")

// The homes that fit the search: in its regions and big enough for the group.
export const found = (brief: Brief) => HOMES.filter((home) => brief.regions.includes(home.region) && home.sleeps >= brief.people)

// The pretend server: it searches, filters, sorts and pages the homes the bots found.
export async function fetchHomes(query: HomeQuery) {
  await wait(200)
  const { brief } = query
  const words = query.search.toLowerCase()
  const value = (home: Home, facet: Facet) => (facet === "budget" ? fitsBudget(home, brief) : home[facet])
  const passes = (home: Home, skip?: Facet) =>
    `${home.name} ${home.place} ${home.region} ${home.site}`.toLowerCase().includes(words) &&
    (["site", "region", "budget"] as const).every((f) => f === skip || query[f].length === 0 || query[f].includes(value(home, f)))
  const all = found(brief)
  const key: Record<string, (home: Home) => number | string> = {
    match: (home) => met(home, brief) * 10_000 - total(home, brief),
    price: (home) => total(home, brief),
    votes: (home) => score(state, home.id),
    drive: (home) => home.drive,
    sleeps: (home) => home.sleeps,
    name: (home) => home.name,
    site: (home) => home.site,
    region: (home) => home.region,
  }
  const by = key[query.sort] ?? key.match
  const rows = all
    .filter((home) => passes(home))
    .sort((a, b) => (by(a) < by(b) ? -1 : by(a) > by(b) ? 1 : 0) * (query.desc ? -1 : 1))
  // Each facet counts what the other filters leave, so a count says what a tick would show.
  const facet = (f: Facet, values: string[]) =>
    values.map((v) => ({ value: v, count: all.filter((home) => value(home, f) === v && passes(home, f)).length }))
  return {
    rows: rows.slice(query.page * query.pageSize, (query.page + 1) * query.pageSize),
    total: rows.length,
    facets: {
      site: facet("site", SITES),
      region: facet("region", brief.regions),
      budget: facet("budget", ["Within budget", "Over budget"]),
    },
  }
}
