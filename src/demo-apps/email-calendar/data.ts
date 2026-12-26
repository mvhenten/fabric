// Made-up mail and calendar data, and a pretend server that searches, filters, sorts
// and pages it the way a real API does. Everything is relative to today, so
// the demo always looks current.
import { addDays, setHours, setMinutes, startOfDay, startOfWeek, subDays, subHours, subMinutes } from "date-fns"

import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types"

export type FolderId = "inbox" | "drafts" | "sent" | "archive" | "support" | "trash"
export type Person = { name: string; email: string }
export type Message = {
  id: string
  folder: FolderId
  from: Person
  to: Person[]
  subject: string
  body: string[]
  received: Date
  unread: boolean
  flagged: boolean
  eventId?: string
}

export const ME: Person = { name: "Sam Visser", email: "sam@northwind.example" }

const P = {
  noor: { name: "Noor Haddad", email: "noor@northwind.example" },
  lars: { name: "Lars Jansen", email: "lars@northwind.example" },
  mei: { name: "Mei Tanaka", email: "mei@northwind.example" },
  ruben: { name: "Ruben de Wit", email: "ruben@northwind.example" },
  amara: { name: "Amara Okafor", email: "amara@harbourlogistics.example" },
  tom: { name: "Tom Becker", email: "tom.becker@greenfield.example" },
  ines: { name: "Inês Costa", email: "ines@studio-costa.example" },
  billing: { name: "Northwind Billing", email: "billing@northwind.example" },
  github: { name: "Repository updates", email: "notifications@northwind.example" },
  hr: { name: "People Team", email: "people@northwind.example" },
  eva: { name: "Eva de Vries", email: "eva.devries@mail.example" },
  karim: { name: "Karim Benali", email: "karim@harbourlogistics.example" },
} satisfies Record<string, Person>

const now = new Date()
const week = startOfWeek(startOfDay(now), { weekStartsOn: 1 })
const at = (day: number, hour: number, minute = 0) => setMinutes(setHours(addDays(week, day), hour), minute)

// The hand-written messages carry the story; the generated ones fill the folders so
// paging, sorting and search have something to work on.
const WRITTEN: Array<Omit<Message, "id" | "to"> & { to?: Person[] }> = [
  {
    folder: "inbox",
    from: P.noor,
    subject: "Q1 roadmap review: agenda and pre-read",
    body: [
      "Hi Sam,",
      "I've put the agenda for this week's roadmap review in the shared folder. Could you look over the pre-read before then? The section on the billing migration is still thin, and I'd like your view on the dates.",
      "We have 90 minutes. I'd suggest 30 on billing, 30 on the mobile app and the rest on hiring.",
      "Thanks, Noor",
    ],
    received: subMinutes(now, 12),
    unread: true,
    flagged: true,
    eventId: "roadmap",
  },
  {
    folder: "inbox",
    from: P.amara,
    subject: "Delivery window for the Rotterdam shipment",
    body: [
      "Hello Sam,",
      "The Rotterdam shipment is ready to leave the warehouse. We can deliver on Tuesday between 08:00 and 12:00, or on Wednesday afternoon.",
      "Please let me know which window suits your team, and who will sign for it on site.",
      "Kind regards, Amara Okafor, Harbour Logistics",
    ],
    received: subMinutes(now, 47),
    unread: true,
    flagged: false,
  },
  {
    folder: "inbox",
    from: P.lars,
    subject: "Re: Staging is slow again",
    body: [
      "I found it. The nightly import job was holding a lock on the orders table for about 20 minutes. I've moved it to 03:00 and added an index.",
      "Staging should feel normal again. Shout if it doesn't.",
      "Lars",
    ],
    received: subHours(now, 2),
    unread: false,
    flagged: false,
  },
  {
    folder: "inbox",
    from: P.mei,
    subject: "Design critique moved to Wednesday",
    body: [
      "Hi all,",
      "The design critique moves from Tuesday to Wednesday at 14:00, same room. We'll look at the new onboarding flow and the settings pages.",
      "Bring your laptop if you want to click through the prototype.",
      "Mei",
    ],
    received: subHours(now, 4),
    unread: true,
    flagged: false,
    eventId: "critique",
  },
  {
    folder: "inbox",
    from: P.billing,
    subject: "Invoice INV-20418 is ready",
    body: [
      "Your invoice for this month is ready. The total is € 1,284.00, due in 30 days.",
      "You can download the PDF from the billing page in your account.",
    ],
    received: subHours(now, 7),
    unread: false,
    flagged: false,
  },
  {
    folder: "inbox",
    from: P.tom,
    subject: "Contract renewal: two questions",
    body: [
      "Hi Sam,",
      "Before we sign the renewal, two questions. Does the new price include the support hours we agreed on in May? And can we move the start date to the first of next month?",
      "Happy to discuss on a call if that's easier.",
      "Best, Tom",
    ],
    received: subDays(now, 1),
    unread: false,
    flagged: true,
  },
  {
    folder: "inbox",
    from: P.hr,
    subject: "Reminder: submit your holiday plans",
    body: [
      "Hi everyone,",
      "Please add your holiday plans for the coming quarter to the team calendar by Friday. It helps us plan cover for support.",
      "The People Team",
    ],
    received: subDays(now, 1),
    unread: false,
    flagged: false,
  },
  {
    folder: "inbox",
    from: P.ruben,
    subject: "Lunch on Friday?",
    body: ["Hey, the new place on the corner finally opened. Friday at 12:30? I'll book a table for four.", "Ruben"],
    received: subDays(now, 2),
    unread: false,
    flagged: false,
    eventId: "lunch",
  },
  {
    folder: "inbox",
    from: P.ines,
    subject: "Illustrations for the help centre",
    body: [
      "Hi Sam,",
      "Attached are the first sketches for the help centre illustrations. I went with soft shapes and the brand blue, as we discussed.",
      "I'd love feedback by the end of next week so I can start on the final versions.",
      "Inês",
    ],
    received: subDays(now, 3),
    unread: false,
    flagged: false,
  },
  {
    folder: "sent",
    from: ME,
    to: [P.lars],
    subject: "Staging is slow again",
    body: ["Hi Lars,", "Staging takes ten seconds to load the orders page since this morning. Could you take a look?", "Sam"],
    received: subHours(now, 5),
    unread: false,
    flagged: false,
  },
  {
    folder: "sent",
    from: ME,
    to: [P.tom],
    subject: "Renewal proposal",
    body: ["Hi Tom,", "Please find our renewal proposal attached. It keeps this year's terms, with a 3% price change.", "Sam"],
    received: subDays(now, 4),
    unread: false,
    flagged: false,
  },
  {
    folder: "drafts",
    from: ME,
    to: [P.amara],
    subject: "Re: Delivery window for the Rotterdam shipment",
    body: ["Hi Amara,", "Tuesday morning works for us. Karim from our warehouse team will sign for it."],
    received: subMinutes(now, 30),
    unread: false,
    flagged: false,
  },
  {
    folder: "support",
    from: P.eva,
    subject: "Can't reset my password",
    body: [
      "Hello,",
      "I asked for a password reset three times, but the email never arrives. I checked my spam folder too.",
      "Could you help? My account is under this address.",
      "Eva de Vries",
    ],
    received: subHours(now, 1),
    unread: true,
    flagged: false,
  },
  {
    folder: "support",
    from: P.karim,
    subject: "Export to CSV leaves out the last row",
    body: [
      "Hi support,",
      "When I export the shipments list to CSV, the last row is always missing. It happens in Chrome and in Firefox.",
      "Karim",
    ],
    received: subHours(now, 9),
    unread: false,
    flagged: true,
  },
  {
    folder: "trash",
    from: P.github,
    subject: "[northwind/web] Weekly digest",
    body: ["12 pull requests merged, 4 opened and 31 issues closed this week."],
    received: subDays(now, 6),
    unread: false,
    flagged: false,
  },
]

const FILLER_SENDERS = [P.github, P.noor, P.lars, P.mei, P.ruben, P.billing, P.hr, P.amara]
const FILLER_SUBJECTS = [
  ["[northwind/web] Pull request #%n: Fix date picker in Safari", "Lars asked for your review on this pull request."],
  ["Weekly metrics: sign-ups up %n%", "Sign-ups grew this week, mostly from the new landing page."],
  ["Notes from the support sync", "We closed %n tickets and found two bugs worth fixing this sprint."],
  ["Your expense report was approved", "Your expense report of € %n.00 was approved and will be paid next week."],
  ["Office: the third floor is closed on Monday", "The cleaners need the floor for the day. Please work from the second floor."],
  ["Interview feedback for the frontend role", "Please add your notes on candidate %n to the hiring tracker by Wednesday."],
  ["Re: Release notes draft", "Looks good to me. I fixed two typos in the section on exports."],
] as const

const filler: Array<Omit<Message, "id" | "to"> & { to?: Person[] }> = Array.from({ length: 52 }, (_, i) => {
  const [subject, line] = FILLER_SUBJECTS[i % FILLER_SUBJECTS.length]
  const n = String(((i * 37) % 90) + 10)
  const folder: FolderId = i < 30 ? "inbox" : i < 42 ? "archive" : i < 48 ? "sent" : "support"
  const from = folder === "sent" ? ME : FILLER_SENDERS[i % FILLER_SENDERS.length]
  return {
    folder,
    from,
    to: folder === "sent" ? [FILLER_SENDERS[i % FILLER_SENDERS.length]] : undefined,
    subject: subject.replace("%n", n),
    body: [line.replace("%n", n)],
    received: subHours(now, 80 + i * 19),
    unread: folder !== "sent" && i % 9 === 0,
    flagged: i % 13 === 0,
  }
})

let messages: Message[] = [...WRITTEN, ...filler].map((m, i) => ({ ...m, id: `m${i + 1}`, to: m.to ?? [ME] }))

export const FOLDERS: Array<{ id: FolderId; label: string }> = [
  { id: "inbox", label: "Inbox" },
  { id: "drafts", label: "Drafts" },
  { id: "sent", label: "Sent" },
  { id: "archive", label: "Archive" },
  { id: "support", label: "Support" },
  { id: "trash", label: "Trash" },
]

export type MailFilter = "all" | "unread" | "flagged"
export type MailSort = "newest" | "oldest" | "sender"
export type MailQuery = { folder: FolderId; search: string; filter: MailFilter; sort: MailSort; page: number }
export const PAGE_SIZE = 15

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const matches = (m: Message, search: string) =>
  [m.subject, m.from.name, m.from.email, ...m.body].some((text) => text.toLowerCase().includes(search.toLowerCase()))

// The shared Support mailbox fails on its first load, so the demo shows an error with
// an action. Retrying reaches it.
let supportReachable = false
export class MailboxUnreachable extends Error {}

export async function fetchMessages(query: MailQuery) {
  await wait(220)
  if (query.folder === "support" && !supportReachable) {
    supportReachable = true
    throw new MailboxUnreachable("The shared Support mailbox did not answer.")
  }
  const inFolder = messages.filter((m) => m.folder === query.folder && matches(m, query.search))
  const counts = {
    all: inFolder.length,
    unread: inFolder.filter((m) => m.unread).length,
    flagged: inFolder.filter((m) => m.flagged).length,
  }
  const found = inFolder.filter((m) => query.filter === "all" || m[query.filter])
  found.sort((a, b) =>
    query.sort === "sender"
      ? a.from.name.localeCompare(b.from.name)
      : (a.received.getTime() - b.received.getTime()) * (query.sort === "oldest" ? 1 : -1)
  )
  const start = query.page * PAGE_SIZE
  return { items: found.slice(start, start + PAGE_SIZE), total: found.length, counts }
}

export async function fetchMessage(id: string) {
  await wait(120)
  const message = messages.find((m) => m.id === id)
  if (message === undefined) throw new Error(`There is no message with id ${id}`)
  return message
}

// A calendar knows a colleague by first name only.
export const mailFrom = (name: string) => messages.find((m) => m.from.name === name || m.from.name.startsWith(`${name} `))

export async function fetchUnreadCounts() {
  await wait(120)
  return Object.fromEntries(FOLDERS.map((f) => [f.id, messages.filter((m) => m.folder === f.id && m.unread).length]))
}

export async function updateMessage(id: string, patch: Partial<Message>) {
  await wait(150)
  messages = messages.map((m) => (m.id === id ? { ...m, ...patch } : m))
}

// Sending to the .invalid domain fails, so the demo shows a send error with a retry.
export async function sendMessage(draft: { to: string; subject: string; body: string }) {
  await wait(600)
  if (draft.to.trim().endsWith(".invalid")) throw new Error(`The mail server for ${draft.to.trim()} did not answer.`)
  messages = [
    {
      id: `m${messages.length + 1}`,
      folder: "sent",
      from: ME,
      to: [{ name: draft.to, email: draft.to }],
      subject: draft.subject,
      body: draft.body.split("\n").filter(Boolean),
      received: new Date(),
      unread: false,
      flagged: false,
    },
    ...messages,
  ]
}

export async function searchEvents(search: string) {
  await wait(150)
  return EVENTS.filter((e) => e.title.toLowerCase().includes(search.toLowerCase())).slice(0, 5)
}

// The calendars, each with its own colour.
export const CALENDARS = [
  { id: "work", label: "Work", color: "var(--color-chart-1)" },
  { id: "team", label: "Team", color: "var(--color-chart-2)" },
  { id: "personal", label: "Personal", color: "var(--color-chart-4)" },
] as const
export type CalendarId = (typeof CALENDARS)[number]["id"]
export type EventData = { calendar: CalendarId; location: string; people: string[]; notes: string }

const event = (
  id: string,
  title: string,
  start: Date,
  end: Date,
  data: EventData,
  allDay = false
): CalendarEvent<EventData> => ({
  id,
  title,
  start,
  end,
  allDay,
  data,
  color: CALENDARS.find((c) => c.id === data.calendar)!.color,
})

export const EVENTS: CalendarEvent<EventData>[] = [
  event("standup-1", "Team stand-up", at(0, 9, 15), at(0, 9, 30), { calendar: "team", location: "Video call", people: ["Noor", "Lars", "Mei", "Ruben"], notes: "What we did, what we'll do, what blocks us." }),
  event("standup-2", "Team stand-up", at(1, 9, 15), at(1, 9, 30), { calendar: "team", location: "Video call", people: ["Noor", "Lars", "Mei", "Ruben"], notes: "What we did, what we'll do, what blocks us." }),
  event("standup-3", "Team stand-up", at(2, 9, 15), at(2, 9, 30), { calendar: "team", location: "Video call", people: ["Noor", "Lars", "Mei", "Ruben"], notes: "What we did, what we'll do, what blocks us." }),
  event("standup-4", "Team stand-up", at(3, 9, 15), at(3, 9, 30), { calendar: "team", location: "Video call", people: ["Noor", "Lars", "Mei", "Ruben"], notes: "What we did, what we'll do, what blocks us." }),
  event("standup-5", "Team stand-up", at(4, 9, 15), at(4, 9, 30), { calendar: "team", location: "Video call", people: ["Noor", "Lars", "Mei", "Ruben"], notes: "What we did, what we'll do, what blocks us." }),
  event("planning", "Sprint planning", at(0, 10, 0), at(0, 11, 30), { calendar: "team", location: "Room Amstel", people: ["Noor", "Lars", "Mei", "Ruben"], notes: "Pick the work for the next two weeks." }),
  event("delivery", "Rotterdam delivery", at(1, 8, 0), at(1, 12, 0), { calendar: "work", location: "Warehouse, dock 3", people: ["Karim Benali", "Amara Okafor"], notes: "Harbour Logistics delivers the shipment. Karim signs for it." }),
  event("tom", "Call with Tom Becker", at(1, 14, 0), at(1, 14, 45), { calendar: "work", location: "Phone", people: ["Tom Becker"], notes: "Contract renewal: support hours and start date." }),
  event("critique", "Design critique", at(2, 14, 0), at(2, 15, 0), { calendar: "team", location: "Room IJ", people: ["Mei", "Inês Costa", "Noor"], notes: "Onboarding flow and the settings pages." }),
  event("dentist", "Dentist", at(2, 17, 30), at(2, 18, 15), { calendar: "personal", location: "Tandartspraktijk Oost", people: [], notes: "Check-up." }),
  event("roadmap", "Q1 roadmap review", at(3, 13, 0), at(3, 14, 30), { calendar: "work", location: "Room Amstel", people: ["Noor", "Lars", "Mei", "Tom Becker"], notes: "Billing migration, mobile app, hiring." }),
  event("one-on-one", "1:1 with Noor", at(3, 16, 0), at(3, 16, 30), { calendar: "work", location: "Coffee corner", people: ["Noor"], notes: "" }),
  event("lunch", "Lunch at De Hoek", at(4, 12, 30), at(4, 13, 30), { calendar: "personal", location: "De Hoek, corner of the street", people: ["Ruben", "Lars", "Mei"], notes: "Ruben books a table for four." }),
  event("release", "Release 4.2", addDays(week, 4), addDays(week, 5), { calendar: "team", location: "", people: ["Lars", "Ruben"], notes: "Freeze at noon, ship at 16:00." }, true),
  event("run", "Run club", at(5, 9, 0), at(5, 10, 0), { calendar: "personal", location: "Vondelpark", people: [], notes: "10 km, easy pace." }),
]
