// Made-up hosts, boxes, snapshots and logs for the agent sandbox runtime demo, and a
// pretend server that searches, filters, sorts and pages them like a real API (rule 2).
// Everything is generated from a fixed seed and a fixed "now", so every visit and every
// shared link shows the same data.

export const NOW = Date.parse("2026-12-11T15:40:00Z")
const MINUTE = 60_000
const HOUR = 60 * MINUTE

// A small seeded random generator (mulberry32), so the data never changes between builds.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = random(20261211)
const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)]
const hex = (length: number) => Array.from({ length }, () => Math.floor(rand() * 16).toString(16)).join("")

export type HostState = "Online" | "Draining" | "Unreachable"

export type Host = {
  id: string
  region: string
  provider: string
  cpus: number
  memoryGb: number
  diskTb: number
  capacity: number
  state: HostState
  kernel: string
  vmm: string
  lastSeen: number
}

export const HOSTS: Host[] = [
  { id: "ams-metal-01", region: "Amsterdam", provider: "Hetzner AX162", cpus: 96, memoryGb: 512, diskTb: 7.6, capacity: 32, state: "Online", kernel: "6.18.62", vmm: "Firecracker 1.13", lastSeen: NOW - 8_000 },
  { id: "ams-metal-02", region: "Amsterdam", provider: "Hetzner AX162", cpus: 96, memoryGb: 512, diskTb: 7.6, capacity: 32, state: "Online", kernel: "6.18.62", vmm: "Firecracker 1.13", lastSeen: NOW - 5_000 },
  { id: "ams-metal-03", region: "Amsterdam", provider: "Hetzner AX102", cpus: 32, memoryGb: 256, diskTb: 3.8, capacity: 16, state: "Draining", kernel: "6.18.58", vmm: "Firecracker 1.12", lastSeen: NOW - 12_000 },
  { id: "fra-metal-01", region: "Frankfurt", provider: "Hetzner AX162", cpus: 96, memoryGb: 512, diskTb: 7.6, capacity: 32, state: "Online", kernel: "6.18.62", vmm: "Firecracker 1.13", lastSeen: NOW - 3_000 },
  { id: "fra-metal-02", region: "Frankfurt", provider: "Hetzner AX162", cpus: 96, memoryGb: 512, diskTb: 7.6, capacity: 32, state: "Online", kernel: "6.18.62", vmm: "Firecracker 1.13", lastSeen: NOW - 9_000 },
  { id: "fra-metal-03", region: "Frankfurt", provider: "Hetzner AX102", cpus: 32, memoryGb: 256, diskTb: 3.8, capacity: 16, state: "Unreachable", kernel: "6.18.62", vmm: "Firecracker 1.13", lastSeen: NOW - 38 * MINUTE },
  { id: "hel-metal-01", region: "Helsinki", provider: "Hetzner AX162", cpus: 96, memoryGb: 512, diskTb: 7.6, capacity: 32, state: "Online", kernel: "6.18.62", vmm: "Cloud Hypervisor 47", lastSeen: NOW - 4_000 },
  { id: "hel-metal-02", region: "Helsinki", provider: "Hetzner AX52", cpus: 16, memoryGb: 128, diskTb: 1.9, capacity: 8, state: "Online", kernel: "6.18.62", vmm: "Cloud Hypervisor 47", lastSeen: NOW - 6_000 },
]

export const BOX_STATES = ["Running", "Idle", "Starting", "Paused", "Stopped", "Failed"] as const
export type BoxState = (typeof BOX_STATES)[number]

export type Box = {
  id: string
  session: string
  repo: string
  persona: string
  harness: string
  model: string
  host: string
  state: BoxState
  cpus: number
  memoryGb: number
  diskGb: number
  memoryUsed: number
  started: number
  lastActivity: number
  turns: number
  failure?: string
}

const TASKS = [
  "Fix flaky checkout test",
  "Add rate limits to the public API",
  "Upgrade to React 19",
  "Write the invoice export",
  "Review the billing migration",
  "Split the orders service",
  "Port the CLI to Rust",
  "Draft the search spec",
  "Triage nightly test failures",
  "Add dark mode to settings",
  "Speed up the CI cache",
  "Rename tenant to workspace",
  "Fix the webhook retry loop",
  "Move images to object storage",
  "Add audit log to admin",
  "Replace moment with date-fns",
  "Investigate the memory leak",
  "Write onboarding wizard",
  "Bump OpenTofu providers",
  "Add pagination to the reports API",
  "Fix timezone bug in calendar",
  "Remove the legacy importer",
]
const REPOS = [
  "northwind/storefront",
  "northwind/billing-api",
  "northwind/infra",
  "lumen/docs",
  "lumen/mobile-app",
  "harbor/cli",
  "harbor/agent-runtime",
  "acorn/data-pipeline",
]
const PERSONAS = ["builder", "reviewer", "foreman", "explorer", "investigator", "writer"]
const HARNESSES = [
  { harness: "Claude Code", models: ["claude-opus-5-5", "claude-sonnet-5-5"] },
  { harness: "Codex", models: ["gpt-5.2-codex"] },
  { harness: "Gemini CLI", models: ["gemini-3-pro"] },
]
const FAILURES = [
  "Out of memory: the agent used 15.8 of 16 GB, and the box was stopped.",
  "The harness exited with code 137 during turn 14.",
  "The disk is full: 40 of 40 GB used by node_modules and build output.",
  "The host stopped answering, so the box was marked failed.",
]

// States weighted toward what a busy fleet looks like: mostly running and idle boxes.
const STATE_WEIGHTS: Array<[BoxState, number]> = [
  ["Running", 52],
  ["Idle", 22],
  ["Starting", 4],
  ["Paused", 8],
  ["Stopped", 9],
  ["Failed", 5],
]
function pickState(): BoxState {
  let roll = rand() * 100
  for (const [state, weight] of STATE_WEIGHTS) {
    roll -= weight
    if (roll < 0) return state
  }
  return "Running"
}

function makeBoxes(): Box[] {
  const boxes: Box[] = []
  for (const host of HOSTS) {
    // Fill each host to a realistic share of its capacity.
    const share = host.state === "Draining" ? 0.35 : host.state === "Unreachable" ? 0.6 : 0.55 + rand() * 0.4
    const count = Math.round(host.capacity * share)
    for (let i = 0; i < count; i++) {
      const { harness, models } = pick(HARNESSES)
      const size = pick([
        { cpus: 2, memoryGb: 8, diskGb: 20 },
        { cpus: 4, memoryGb: 16, diskGb: 40 },
        { cpus: 8, memoryGb: 32, diskGb: 80 },
      ])
      const state: BoxState = host.state === "Unreachable" ? (rand() < 0.5 ? "Failed" : "Paused") : pickState()
      const started = NOW - Math.floor(rand() * 30 * HOUR) - 5 * MINUTE
      const live = state === "Running" || state === "Starting"
      const lastActivity = live ? NOW - Math.floor(rand() * 90_000) : started + Math.floor(rand() * (NOW - started))
      boxes.push({
        id: `box-${hex(6)}`,
        session: pick(TASKS),
        repo: pick(REPOS),
        persona: pick(PERSONAS),
        harness,
        model: pick(models),
        host: host.id,
        state,
        ...size,
        memoryUsed: state === "Stopped" ? 0 : Math.round(size.memoryGb * (0.2 + rand() * 0.7) * 10) / 10,
        started,
        lastActivity,
        turns: state === "Starting" ? 0 : 1 + Math.floor(rand() * 40),
        failure: state === "Failed" ? (host.state === "Unreachable" ? FAILURES[3] : pick(FAILURES.slice(0, 3))) : undefined,
      })
    }
  }
  return boxes
}

export const BOXES: Box[] = makeBoxes()

// The boxes a host counts against its capacity: every box that holds a slot.
export const usedSlots = (host: Host) => BOXES.filter((b) => b.host === host.id && b.state !== "Stopped").length

export type SnapshotReason = "End of turn" | "Manual" | "Before restore" | "Nightly"

export type Snapshot = {
  id: string
  box: string
  created: number
  sizeGb: number
  reason: SnapshotReason
  turn: number
  state: "Ready" | "Taking"
}

const snapshots = new Map<string, Snapshot[]>()

// A box's snapshots, newest first. Generated once per box, then kept, so new ones can join.
export function snapshotsFor(box: Box): Snapshot[] {
  const known = snapshots.get(box.id)
  if (known) return known
  const r = random(parseInt(box.id.slice(4), 16))
  const count = box.state === "Starting" ? 0 : Math.min(box.turns, 1 + Math.floor(r() * 6))
  const span = box.lastActivity - box.started
  const list: Snapshot[] = Array.from({ length: count }, (_, i) => {
    const created = box.lastActivity - Math.floor((span * i) / Math.max(count, 1)) - Math.floor(r() * 4 * MINUTE)
    return {
      id: `snap-${Math.floor(r() * 0xffffff).toString(16).padStart(6, "0")}`,
      box: box.id,
      created,
      sizeGb: Math.round((1.2 + r() * box.diskGb * 0.3) * 10) / 10,
      reason: (["End of turn", "End of turn", "End of turn", "Manual", "Nightly", "Before restore"] as const)[Math.floor(r() * 6)],
      turn: Math.max(1, box.turns - i * Math.ceil(box.turns / Math.max(count, 1))),
      state: "Ready",
    }
  })
  snapshots.set(box.id, list)
  return list
}

export function addSnapshot(box: Box, snapshot: Snapshot) {
  snapshots.set(box.id, [snapshot, ...snapshotsFor(box)])
}

export type LogLevel = "info" | "warn" | "error"
export type LogLine = { at: number; level: LogLevel; source: string; text: string }

// A box's log: boot, clone, harness start, then turns with tool calls, ending in its state.
export function logsFor(box: Box): LogLine[] {
  const r = random(parseInt(box.id.slice(4), 16) + 7)
  const host = HOSTS.find((h) => h.id === box.host)!
  const lines: LogLine[] = []
  let at = box.started
  const add = (level: LogLevel, source: string, text: string, step = 400 + r() * 4000) => {
    at += step
    lines.push({ at, level, source, text })
  }
  add("info", "vmm", `${host.vmm}: booting ${box.id} with ${box.cpus} vCPU, ${box.memoryGb} GB memory`, 0)
  add("info", "vmm", `Restored base image agent-base:2026.12.08 (${box.diskGb} GB disk)`)
  add("info", "guest", "Network up: 10.42.0.0/16, egress through the proxy")
  add("info", "guest", `Cloning ${box.repo} at main`)
  add("info", "guest", `Cloned ${box.repo}: ${Math.floor(800 + r() * 9000)} files in ${(2 + r() * 9).toFixed(1)} s`)
  add("info", "harness", `${box.harness} started as ${box.persona}, model ${box.model}`)
  if (box.state === "Starting") return lines
  const tools = ["Read", "Edit", "Bash: npm test", "Bash: git status", "Grep", "Bash: npm run build", "Write", "Bash: gh pr view"]
  const span = box.lastActivity - at
  const turns = Math.min(box.turns, 12)
  for (let t = Math.max(1, box.turns - turns + 1); t <= box.turns; t++) {
    add("info", "harness", `Turn ${t} started`, span / (turns * 4))
    const calls = 2 + Math.floor(r() * 4)
    for (let c = 0; c < calls; c++) add("info", "tool", pick(tools), span / (turns * 8))
    if (r() < 0.15) add("warn", "guest", `Memory at ${Math.round(70 + r() * 20)}% of ${box.memoryGb} GB`)
    if (r() < 0.1) add("warn", "tool", "Bash: npm test exited with code 1; the agent retries")
    add("info", "snapshot", `Turn ${t} ended; snapshot taken`, span / (turns * 8))
  }
  if (box.state === "Idle") add("info", "harness", "Waiting for the next prompt")
  if (box.state === "Paused") add("info", "vmm", "Paused; memory kept on the host")
  if (box.state === "Stopped") add("info", "vmm", "Stopped by the session owner; disk kept for 7 days")
  if (box.state === "Failed") {
    if (box.failure?.startsWith("Out of memory")) add("warn", "guest", "Memory pressure: reclaiming page cache")
    add("error", box.failure?.startsWith("The host") ? "control" : "vmm", box.failure ?? "The box failed.")
  }
  return lines
}

// The pretend server. It waits a little, like a real call, then answers from the data above.

export type BoxQuery = {
  search: string
  state: string[]
  host: string[]
  harness: string[]
  sort: { id: string; desc: boolean } | null
  page: number
  pageSize: number
}

export type BoxFacet = "state" | "host" | "harness"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const matchesSearch = (box: Box, search: string) => {
  const needle = search.trim().toLowerCase()
  return needle === "" || [box.id, box.session, box.repo, box.persona].some((value) => value.toLowerCase().includes(needle))
}

export async function fetchBoxes(query: BoxQuery) {
  await wait(220)
  const passes = (box: Box, skip?: BoxFacet) =>
    matchesSearch(box, query.search) &&
    (["state", "host", "harness"] as const).every(
      (facet) => facet === skip || query[facet].length === 0 || query[facet].includes(box[facet])
    )
  const matches = BOXES.filter((box) => passes(box))
  const { sort } = query
  if (sort) {
    const key = sort.id as keyof Box
    matches.sort((a, b) => ((a[key] ?? "") < (b[key] ?? "") ? -1 : (a[key] ?? "") > (b[key] ?? "") ? 1 : 0) * (sort.desc ? -1 : 1))
  }
  // Each facet counts what the other filters leave, so a count says what a click would show.
  const facet = (key: BoxFacet, values: readonly string[]) =>
    values.map((value) => ({ value, count: BOXES.filter((box) => box[key] === value && passes(box, key)).length }))
  return {
    rows: matches.slice(query.page * query.pageSize, (query.page + 1) * query.pageSize),
    total: matches.length,
    facets: {
      state: facet("state", BOX_STATES),
      host: facet("host", HOSTS.map((h) => h.id)),
      harness: facet("harness", HARNESSES.map((h) => h.harness)),
    },
  }
}

export async function fetchHosts() {
  await wait(180)
  return HOSTS.map((host) => ({ ...host, used: usedSlots(host) }))
}

// Reaching an unreachable host always fails, so the demo can show an error with its actions.
export async function pingHost(host: Host) {
  await wait(900)
  if (host.state === "Unreachable") throw new Error(`${host.id} did not answer within 5 seconds.`)
}

// Changes to a box. Each answers like a real call and changes the data in place.

export async function setBoxState(box: Box, state: BoxState) {
  await wait(500)
  box.state = state
  if (state !== "Failed") box.failure = undefined
}

export async function destroyBox(box: Box) {
  await wait(600)
  BOXES.splice(BOXES.indexOf(box), 1)
}

// Taking a snapshot runs in the background (rule 12): a placeholder row shows at once,
// and the snapshot is ready a few seconds later.
export async function takeSnapshot(box: Box, reason: SnapshotReason = "Manual") {
  const snapshot: Snapshot = {
    id: `snap-${hex(6)}`,
    box: box.id,
    created: NOW,
    sizeGb: Math.round((1.2 + rand() * box.diskGb * 0.3) * 10) / 10,
    reason,
    turn: box.turns,
    state: "Taking",
  }
  addSnapshot(box, snapshot)
  await wait(2500)
  snapshot.state = "Ready"
  return snapshot
}

// Restoring first keeps the current disk as a "Before restore" snapshot, so nothing is lost.
export async function restoreSnapshot(box: Box, snapshot: Snapshot) {
  await takeSnapshot(box, "Before restore")
  box.state = "Running"
  box.failure = undefined
  box.turns = snapshot.turn
}

export async function fetchBox(id: string) {
  await wait(120)
  const box = BOXES.find((b) => b.id === id)
  return box ? { ...box } : null
}

export async function fetchSnapshots(box: Box) {
  await wait(160)
  return snapshotsFor(BOXES.find((b) => b.id === box.id) ?? box).map((s) => ({ ...s }))
}
