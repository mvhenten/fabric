// Made-up sessions, turns and crews for the agent super harness demo, and a pretend
// server that searches, filters, sorts and pages the turns, the way a real API does.
// Times are minutes before "now", so the demo always looks fresh.

export type SessionState = "Running" | "Needs you" | "Idle" | "Failed" | "Stopped"
export type Line = { id: string; from: "you" | "agent" | "tool" | "foreman"; text: string; ago: number }

export type Session = {
  id: string
  title: string
  repo: string
  branch: string
  persona: keyof typeof PERSONAS
  model: string
  box: string
  state: SessionState
  crew: string | null
  ago: number
  startedAgo: number
  tokens: number
  cost: number
  failure?: string
  question?: string
  lines: Line[]
  // Lines a running session still has to say; the demo streams them in one by one.
  script: string[]
}

export type TaskStatus = "Open" | "Blocked" | "Done"
export type Task = { id: string; title: string; session: string | null; pr: number | null; note: string }
export type Crew = {
  id: string
  name: string
  goal: string
  foreman: string
  repo: string
  state: "Running" | "Paused" | "Done"
  expires: string
  tasks: Record<TaskStatus, Task[]>
}

// The personas a session can run as, and what each one does.
export const PERSONAS = {
  Builder: "Takes one task, changes the code, runs the tests and opens one pull request.",
  Reviewer: "Reads a pull request against the task and the design rules, and posts one review.",
  Foreman: "Splits a goal into tasks, starts a session for each one and follows them until they merge.",
  Writer: "Writes and updates documentation in plain steps.",
  Investigator: "Finds the cause of a problem and reports it. Changes nothing.",
}

export const MODELS = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"]

let lineId = 0
const say = (from: Line["from"], text: string, ago: number): Line => ({ id: `l${++lineId}`, from, text, ago })

export const SESSIONS: Session[] = [
  {
    id: "s-7f3a",
    title: "Retry webhook deliveries with backoff",
    repo: "acme/payments-api",
    branch: "feat/webhook-retries",
    persona: "Builder",
    model: "claude-opus-5-5",
    box: "box-eu-14",
    state: "Running",
    crew: "c-webhooks",
    ago: 1,
    startedAgo: 38,
    tokens: 184_220,
    cost: 3.12,
    lines: [
      say("foreman", "Task 3 of the webhooks crew: retry failed deliveries with exponential backoff. Keep the delivery log append-only. Open one PR.", 38),
      say("agent", "Reading how deliveries are sent today. The sender lives in src/webhooks/deliver.ts and writes one row per attempt.", 37),
      say("tool", "$ rg -n \"deliverWebhook\" src\nsrc/webhooks/deliver.ts:41\nsrc/webhooks/queue.ts:12", 36),
      say("agent", "Plan: schedule the next attempt from the queue consumer, at 30 s, 2 min, 10 min, 1 h and 6 h. After the fifth failure the delivery is marked Dead and shows in the dashboard.", 30),
      say("tool", "edit src/webhooks/queue.ts (+48 −6)\nedit src/webhooks/schedule.ts (new, 31 lines)", 22),
      say("tool", "$ npm test -- webhooks\n✓ 23 passed", 9),
    ],
    script: [
      "Tests pass. Adding a test for the Dead state after the fifth attempt.",
      "$ npm test -- webhooks\n✓ 24 passed",
      "Pushing feat/webhook-retries and opening the pull request.",
      "$ gh pr create --fill\nPull request opened.",
      "Waiting for the review check.",
    ],
  },
  {
    id: "s-2c91",
    title: "Move invoice PDFs to object storage",
    repo: "acme/payments-api",
    branch: "feat/invoice-storage",
    persona: "Builder",
    model: "claude-sonnet-5-5",
    box: "box-eu-09",
    state: "Needs you",
    crew: "c-webhooks",
    ago: 6,
    startedAgo: 71,
    tokens: 96_410,
    cost: 1.04,
    question: "Old invoices are still on the file server. Should I copy them now, or only store new ones?",
    lines: [
      say("foreman", "Task 5: store new invoice PDFs in object storage instead of the file server.", 71),
      say("agent", "The generator writes to /srv/invoices today. I added a storage client and switched the writer.", 40),
      say("tool", "edit src/invoices/write.ts (+22 −9)\nedit src/storage/client.ts (new, 58 lines)", 33),
      say("agent", "Old invoices are still on the file server. Should I copy them now, or only store new ones?", 6),
    ],
    script: [],
  },
  {
    id: "s-88e0",
    title: "Fix flaky checkout test on Safari",
    repo: "acme/web",
    branch: "fix/checkout-flake",
    persona: "Builder",
    model: "claude-sonnet-5-5",
    box: "box-eu-03",
    state: "Failed",
    crew: null,
    ago: 14,
    startedAgo: 260,
    tokens: 402_118,
    cost: 4.87,
    failure: "The turn ran past its time limit (TurnTimedOut) while the end-to-end suite was still running.",
    lines: [
      say("you", "The checkout test fails about one run in five on Safari. Find out why and fix it.", 260),
      say("agent", "The test clicks Pay before the card field has mounted. On Safari the iframe loads later.", 230),
      say("tool", "edit e2e/checkout.spec.ts (+4 −1)", 228),
      say("agent", "Running the suite 20 times to prove the fix holds.", 225),
      say("tool", "$ npx playwright test checkout --repeat-each 20 --project webkit\n  14/20 …", 15),
    ],
    script: [],
  },
  {
    id: "s-41bd",
    title: "Review: dark mode for the settings page",
    repo: "acme/web",
    branch: "feat/settings-dark",
    persona: "Reviewer",
    model: "claude-opus-5-5",
    box: "box-eu-11",
    state: "Running",
    crew: "c-design",
    ago: 2,
    startedAgo: 12,
    tokens: 41_930,
    cost: 0.71,
    lines: [
      say("foreman", "Review PR #988 for contrast and button use. Post one review.", 12),
      say("agent", "Reading the diff: 7 files, mostly CSS variables.", 11),
      say("tool", "$ gh pr diff 988 --name-only\nsrc/settings/page.tsx\nsrc/styles/tokens.css\n…", 10),
      say("agent", "The theme switch saves at once, good. The danger zone button is red, but its action can be undone, so I'll ask for a secondary button.", 4),
    ],
    script: [
      "Checking contrast of the muted text in dark mode.",
      "Muted text is 4.9:1 on the dark card. That passes.",
      "Posting the review: one change requested, two notes.",
      "$ gh pr review 988 --request-changes --body-file review.md",
    ],
  },
  {
    id: "s-c07d",
    title: "Crew foreman: webhooks hardening",
    repo: "acme/payments-api",
    branch: "main",
    persona: "Foreman",
    model: "claude-opus-5-5",
    box: "box-eu-01",
    state: "Idle",
    crew: "c-webhooks",
    ago: 9,
    startedAgo: 1440,
    tokens: 612_004,
    cost: 9.4,
    lines: [
      say("you", "Harden webhooks: retries, signing, a dead letter view and storage for invoices. One PR per task.", 1440),
      say("agent", "Split the goal into 6 tasks and started crew sessions for the first three.", 1430),
      say("agent", "Task 1 (signing) merged as #405. Task 2 (delivery log) merged as #407.", 300),
      say("agent", "Task 5 asks a question about old invoices. I paused it and asked you on the card.", 9),
    ],
    script: [],
  },
  {
    id: "s-5e12",
    title: "Upgrade the iOS app to the new SDK",
    repo: "acme/mobile",
    branch: "chore/sdk-27",
    persona: "Builder",
    model: "claude-sonnet-5-5",
    box: "box-us-02",
    state: "Idle",
    crew: null,
    ago: 55,
    startedAgo: 190,
    tokens: 230_877,
    cost: 2.36,
    lines: [
      say("you", "Upgrade the iOS app to SDK 27 and fix what breaks.", 190),
      say("agent", "Three deprecations: the old photo picker, the background fetch API and one font call. All fixed.", 70),
      say("tool", "$ xcodebuild test -scheme Acme\n** TEST SUCCEEDED **", 58),
      say("agent", "Opened #233. The build is green.", 55),
    ],
    script: [],
  },
  {
    id: "s-9a40",
    title: "Write the runbook for the database failover",
    repo: "acme/infra",
    branch: "docs/failover",
    persona: "Writer",
    model: "claude-haiku-5-5",
    box: "box-eu-07",
    state: "Stopped",
    crew: null,
    ago: 600,
    startedAgo: 720,
    tokens: 58_310,
    cost: 0.22,
    lines: [
      say("you", "Write a runbook for a manual database failover. Plain steps, one per line.", 720),
      say("agent", "Wrote docs/runbooks/failover.md with 14 steps and a rollback section. Opened #77.", 640),
      say("you", "Merged, thanks. Stopping this one.", 600),
    ],
    script: [],
  },
  {
    id: "s-1f6c",
    title: "Empty states for the reports page",
    repo: "acme/web",
    branch: "feat/reports-empty",
    persona: "Builder",
    model: "claude-sonnet-5-5",
    box: "box-eu-05",
    state: "Needs you",
    crew: "c-design",
    ago: 21,
    startedAgo: 95,
    tokens: 77_502,
    cost: 0.88,
    question: "The spec has no wording for a report with no data yet. Is \"Nothing to report yet\" fine?",
    lines: [
      say("foreman", "Task 2 of the web app refresh: give every report tile an empty state with one action.", 95),
      say("agent", "Added the empty state to 6 tiles. Each links to the page that fills it.", 30),
      say("agent", "The spec has no wording for a report with no data yet. Is \"Nothing to report yet\" fine?", 21),
    ],
    script: [],
  },
  {
    id: "s-6b2e",
    title: "Crew foreman: web app refresh",
    repo: "acme/web",
    branch: "main",
    persona: "Foreman",
    model: "claude-opus-5-5",
    box: "box-eu-01",
    state: "Idle",
    crew: "c-design",
    ago: 4,
    startedAgo: 2880,
    tokens: 501_290,
    cost: 7.95,
    lines: [
      say("you", "Refresh the web app: a new sidebar, empty states, dark mode and faster tables.", 2880),
      say("agent", "Six tasks on the board. Two crew sessions are running, one waits for you.", 4),
    ],
    script: [],
  },
  {
    id: "s-0d77",
    title: "Find why the nightly export is slow",
    repo: "acme/data-jobs",
    branch: "main",
    persona: "Investigator",
    model: "claude-opus-5-5",
    box: "box-eu-12",
    state: "Running",
    crew: null,
    ago: 0,
    startedAgo: 25,
    tokens: 66_870,
    cost: 1.18,
    lines: [
      say("you", "The nightly export went from 20 minutes to 2 hours last week. Find out why. Don't change anything yet.", 25),
      say("agent", "Comparing the job logs of last Monday and this Monday.", 24),
      say("tool", "$ jq '.steps[] | {name, seconds}' runs/2026-12-01.json runs/2026-12-08.json", 18),
      say("agent", "The \"join orders\" step went from 4 to 96 minutes. It started after the migration that dropped an index.", 6),
    ],
    script: [
      "$ psql -c \"\\d orders\"\nIndexes: orders_pkey, orders_created_at_idx",
      "orders_customer_id_idx is gone. Migration 0142 dropped it by mistake.",
      "Finding: restore orders_customer_id_idx. I won't change anything, as you asked.",
    ],
  },
]

export const CREWS: Crew[] = [
  {
    id: "c-webhooks",
    name: "Webhooks hardening",
    goal: "Webhooks retry, are signed, and failed ones are easy to find.",
    foreman: "s-c07d",
    repo: "acme/payments-api",
    state: "Running",
    expires: "in 3 days",
    tasks: {
      Open: [
        { id: "t1", title: "Retry deliveries with backoff", session: "s-7f3a", pr: null, note: "Running, tests pass." },
        { id: "t2", title: "Dead letter view in the dashboard", session: null, pr: null, note: "Starts when retries merge." },
      ],
      Blocked: [{ id: "t3", title: "Move invoice PDFs to object storage", session: "s-2c91", pr: null, note: "Waits for your answer about old invoices." }],
      Done: [
        { id: "t4", title: "Sign payloads with HMAC", session: null, pr: 405, note: "Merged." },
        { id: "t5", title: "Append-only delivery log", session: null, pr: 407, note: "Merged." },
      ],
    },
  },
  {
    id: "c-design",
    name: "Web app refresh",
    goal: "The web app has a new sidebar, clear empty states, dark mode and fast tables.",
    foreman: "s-6b2e",
    repo: "acme/web",
    state: "Running",
    expires: "in 6 days",
    tasks: {
      Open: [
        { id: "t6", title: "Review dark mode for settings", session: "s-41bd", pr: 988, note: "Review running." },
        { id: "t7", title: "Search tables on the server", session: null, pr: null, note: "Not started." },
      ],
      Blocked: [{ id: "t8", title: "Empty states for reports", session: "s-1f6c", pr: null, note: "Waits for your wording." }],
      Done: [
        { id: "t9", title: "New sidebar", session: null, pr: 970, note: "Merged." },
        { id: "t10", title: "Show save errors on the field", session: null, pr: 975, note: "Merged." },
        { id: "t11", title: "One search in the top bar", session: null, pr: 981, note: "Merged." },
      ],
    },
  },
  {
    id: "c-q4-deps",
    name: "Quarterly dependency bumps",
    goal: "Every service runs on supported versions of its dependencies.",
    foreman: "s-c07d",
    repo: "acme/infra",
    state: "Done",
    expires: "ended 2 days ago",
    tasks: {
      Open: [],
      Blocked: [],
      Done: [
        { id: "t12", title: "Node 24 on all services", session: null, pr: 71, note: "Merged." },
        { id: "t13", title: "Postgres client 9", session: null, pr: 72, note: "Merged." },
        { id: "t14", title: "Drop the old metrics agent", session: null, pr: 74, note: "Merged." },
      ],
    },
  },
]

// Every turn of every session, for the Turns table.
export type Turn = {
  id: number
  session: string
  sessionTitle: string
  prompt: string
  state: "Succeeded" | "Failed" | "Running" | "Cancelled"
  model: string
  started: number
  minutes: number
  tokens: number
  cost: number
}

const PROMPTS = [
  "Run the tests and fix what fails",
  "Open one PR for this task",
  "Answer the review comments",
  "Rebase on main and push",
  "Explain why the build is red",
  "Split the task and start a crew",
  "Write the migration and its rollback",
  "Check the change for accessibility",
]
const TURN_STATES: Turn["state"][] = ["Succeeded", "Succeeded", "Succeeded", "Failed", "Succeeded", "Cancelled", "Succeeded"]

export const TURNS: Turn[] = Array.from({ length: 86 }, (_, i) => {
  const session = SESSIONS[(i * 7) % SESSIONS.length]
  const live = i < 3 && session.state === "Running"
  return {
    id: 2400 - i,
    session: session.id,
    sessionTitle: session.title,
    prompt: PROMPTS[(i * 5) % PROMPTS.length],
    state: live ? "Running" : TURN_STATES[(i * 3) % TURN_STATES.length],
    model: session.model,
    started: i * 37 + (i % 4) * 5,
    minutes: 2 + ((i * 13) % 41),
    tokens: 8_000 + ((i * 7919) % 160_000),
    cost: Math.round((0.05 + ((i * 131) % 400) / 100) * 100) / 100,
  }
})

export type TurnQuery = {
  search: string
  state: string[]
  model: string[]
  sort: { id: string; desc: boolean } | null
  page: number
  pageSize: number
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchTurns(query: TurnQuery) {
  await wait(200)
  const text = query.search.toLowerCase()
  const searched = TURNS.filter((t) => `${t.prompt} ${t.sessionTitle} ${t.id}`.toLowerCase().includes(text))
  const matches = searched.filter(
    (t) => (query.state.length === 0 || query.state.includes(t.state)) && (query.model.length === 0 || query.model.includes(t.model))
  )
  const { sort } = query
  if (sort) {
    const key = sort.id as keyof Turn
    matches.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (sort.desc ? -1 : 1))
  }
  const facets = (key: "state" | "model") =>
    Object.fromEntries([...new Set(TURNS.map((t) => t[key]))].map((value) => [value, searched.filter((t) => t[key] === value).length]))
  return {
    rows: matches.slice(query.page * query.pageSize, (query.page + 1) * query.pageSize),
    total: matches.length,
    facets: { state: facets("state"), model: facets("model") },
  }
}

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto", style: "short" })
export function ago(minutes: number) {
  if (minutes < 1) return "now"
  if (minutes < 60) return relative.format(-minutes, "minute")
  if (minutes < 1440) return relative.format(-Math.round(minutes / 60), "hour")
  return relative.format(-Math.round(minutes / 1440), "day")
}

export const number = new Intl.NumberFormat()
export const money = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" })
