import { TZDate } from "@date-fns/tz"
import { CronExpressionParser } from "cron-parser"
import cronstrue from "cronstrue"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Sheet } from "@/components/shell/Sheet"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "cn"

type Option = { value: string; label: string }

// Each preset builds its expression; the ones that take a time get it from the time field.
const PRESETS: Array<Option & { cron?: (minute: number, hour: number) => string }> = [
  { value: "quarter", label: "Every 15 minutes", cron: () => "*/15 * * * *" },
  { value: "hourly", label: "Every hour", cron: () => "0 * * * *" },
  { value: "daily", label: "Every day at…", cron: (m, h) => `${m} ${h} * * *` },
  { value: "weekdays", label: "Every weekday at…", cron: (m, h) => `${m} ${h} * * 1-5` },
  { value: "monday", label: "Every Monday at…", cron: (m, h) => `${m} ${h} * * 1` },
  { value: "monthly", label: "On the 1st of every month at…", cron: (m, h) => `${m} ${h} 1 * *` },
  { value: "custom", label: "Custom expression" },
]
const TAKES_TIME = new Set(["daily", "weekdays", "monday", "monthly"])

const LOCAL_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone
const ZONES = Intl.supportedValuesOf("timeZone").includes(LOCAL_ZONE)
  ? Intl.supportedValuesOf("timeZone")
  : [LOCAL_ZONE, ...Intl.supportedValuesOf("timeZone")]
const zoneName = (zone: string) => zone.replaceAll("_", " ")
const offsetOf = (zone: string, at: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: zone, timeZoneName: "shortOffset" })
    .formatToParts(at)
    .find((part) => part.type === "timeZoneName")!.value

const formatRun = (at: Date, zone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(at)
const formatFull = (at: Date, zone: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: zone, dateStyle: "full", timeStyle: "short", hourCycle: "h23" }).format(at)

// Reads an expression back in plain words with its next five runs, or says what is wrong.
function readCron(expression: string, zone: string): { words: string; runs: Date[] } | { error: string } {
  if (expression.trim().split(/\s+/).length !== 5)
    return { error: "Enter five fields: minute, hour, day of month, month and day of week. For example 0 9 * * 1-5." }
  try {
    const runs = CronExpressionParser.parse(expression, { tz: zone }).take(5).map((run) => run.toDate())
    return { words: cronstrue.toString(expression, { use24HourTimeFormat: true }), runs }
  } catch (error) {
    return { error: `${(error as Error).message}. For example 0 9 * * 1-5.` }
  }
}

// Picks when something runs: repeating, as a cron expression in a named time zone, or
// once, at a date and time. Repeating always reads the expression back in plain words
// with the next runs in the chosen zone. On phones every picker opens as a sheet.
export default function ScheduleSample() {
  const [mode, setMode] = useState<"repeat" | "once">("repeat")
  const [zone, setZone] = useState(LOCAL_ZONE)
  const [preset, setPreset] = useState("weekdays")
  const [time, setTime] = useState("09:00")
  const [custom, setCustom] = useState("30 6 * * 1,3,5")
  const [date, setDate] = useState(() => {
    const today = TZDate.tz(LOCAL_ZONE)
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
  })

  const [hour, minute] = time.split(":").map(Number)
  const expression = PRESETS.find((p) => p.value === preset)!.cron?.(minute, hour) ?? custom

  return (
    <div className="relative min-h-[560px] bg-background">
      <form className="grid max-w-xl gap-6 p-6" onSubmit={(event) => event.preventDefault()}>
        <Tabs value={mode} onValueChange={(next) => setMode(next as "repeat" | "once")}>
          <TabsList>
            <TabsTrigger value="repeat">Repeating</TabsTrigger>
            <TabsTrigger value="once">Once</TabsTrigger>
          </TabsList>
        </Tabs>

        <FieldGroup>
          {mode === "repeat" ? (
            <>
              <Field>
                <FieldLabel id="frequency-label" htmlFor="frequency">
                  Runs
                </FieldLabel>
                <Choice
                  id="frequency"
                  label="Runs"
                  value={preset}
                  options={PRESETS}
                  onChange={(next) => {
                    // A custom expression starts from the preset it replaces.
                    if (next === "custom") setCustom(expression)
                    setPreset(next)
                  }}
                />
              </Field>
              {TAKES_TIME.has(preset) && (
                <Field>
                  <FieldLabel htmlFor="run-time">At</FieldLabel>
                  <Input
                    id="run-time"
                    type="time"
                    required
                    className="w-32!"
                    value={time}
                    onChange={(event) => event.target.value && setTime(event.target.value)}
                  />
                </Field>
              )}
              {preset === "custom" && <CustomField value={custom} zone={zone} onChange={setCustom} />}
            </>
          ) : (
            <div className="flex flex-wrap gap-4">
              <Field className="w-auto">
                <FieldLabel id="run-date-label" htmlFor="run-date">
                  On
                </FieldLabel>
                <DatePicker id="run-date" zone={zone} value={date} onChange={setDate} />
              </Field>
              <Field className="w-auto">
                <FieldLabel htmlFor="once-time">At</FieldLabel>
                <Input
                  id="once-time"
                  type="time"
                  required
                  className="w-32!"
                  value={time}
                  onChange={(event) => event.target.value && setTime(event.target.value)}
                />
              </Field>
            </div>
          )}
          <Field>
            <FieldLabel id="zone-label" htmlFor="zone">
              Time zone
            </FieldLabel>
            <ZonePicker id="zone" value={zone} onChange={setZone} />
          </Field>
        </FieldGroup>

        {mode === "repeat" ? (
          <CronReadBack expression={expression} zone={zone} />
        ) : (
          <OnceReadBack at={new TZDate(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute, zone)} zone={zone} />
        )}
      </form>
    </div>
  )
}

function CustomField({ value, zone, onChange }: { value: string; zone: string; onChange: (value: string) => void }) {
  const read = readCron(value, zone)
  return (
    <Field data-invalid={"error" in read}>
      <FieldLabel htmlFor="expression">Cron expression</FieldLabel>
      <FieldDescription>Minute, hour, day of month, month and day of week, split by spaces.</FieldDescription>
      <Input
        id="expression"
        className="font-mono"
        spellCheck={false}
        autoComplete="off"
        value={value}
        aria-invalid={"error" in read}
        onChange={(event) => onChange(event.target.value)}
      />
      {"error" in read && <FieldError>{read.error}</FieldError>}
    </Field>
  )
}

function CronReadBack({ expression, zone }: { expression: string; zone: string }) {
  const read = readCron(expression, zone)
  if ("error" in read) return null
  return (
    <section aria-live="polite" className="grid gap-3 rounded-lg bg-card p-4 shadow-soft">
      <p>
        {read.words}, in {zoneName(zone)}.{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">{expression}</code>
      </p>
      <div className="grid gap-1">
        <h3 className="text-sm text-muted-foreground">Next runs</h3>
        <ol className="grid gap-0.5 font-mono text-sm tabular-nums">
          {read.runs.map((run) => (
            <li key={run.getTime()}>{formatRun(run, zone)}</li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function OnceReadBack({ at, zone }: { at: Date; zone: string }) {
  if (at.getTime() <= Date.now())
    return (
      <p role="alert" className="text-sm text-destructive">
        That time has passed in {zoneName(zone)}. Pick a later date or time.
      </p>
    )
  return (
    <section aria-live="polite" className="grid gap-1 rounded-lg bg-card p-4 shadow-soft">
      <p>
        Runs once on {formatFull(at, zone)}, in {zoneName(zone)}.
      </p>
      {zone !== LOCAL_ZONE && (
        <p className="text-sm text-muted-foreground">That is {formatFull(at, LOCAL_ZONE)} where you are.</p>
      )}
    </section>
  )
}

// A select on larger screens; on phones a button that opens the options in a sheet.
function Choice({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Select
        items={Object.fromEntries(options.map((option) => [option.value, option.label]))}
        value={value}
        onValueChange={(next) => onChange(String(next))}
      >
        <SelectTrigger id={id} className="w-72! max-md:hidden">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <PhoneTrigger id={id} onClick={() => setOpen(true)}>
        {options.find((option) => option.value === value)!.label}
      </PhoneTrigger>
      {open && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          {options.map((option) => (
            <SheetOption
              key={option.value}
              selected={option.value === value}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              {option.label}
            </SheetOption>
          ))}
        </Sheet>
      )}
    </>
  )
}

// A combobox to search the time zones; on phones a sheet with a search field on top.
function ZonePicker({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const offsets = useMemo(() => {
    const now = new Date()
    return new Map(ZONES.map((zone) => [zone, offsetOf(zone, now)]))
  }, [])
  const words = query.toLowerCase().split(/\s+/)
  const found = ZONES.filter((zone) => words.every((word) => zoneName(zone).toLowerCase().includes(word)))
  return (
    <>
      <Combobox items={ZONES} value={value} onValueChange={(next) => next && onChange(next)} itemToStringLabel={zoneName}>
        <ComboboxInput id={id} className="w-72! max-md:hidden" placeholder="Search a city or region" />
        <ComboboxContent>
          <ComboboxEmpty>No time zone matches. Try a city, such as Lisbon.</ComboboxEmpty>
          <ComboboxList>
            {(zone: string) => (
              <ComboboxItem key={zone} value={zone}>
                {zoneName(zone)}
                <span className="ml-auto text-muted-foreground">{offsets.get(zone)}</span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <PhoneTrigger id={id} onClick={() => setOpen(true)}>
        {zoneName(value)}
      </PhoneTrigger>
      {open && (
        <Sheet title="Time zone" onClose={() => setOpen(false)}>
          <Input
            type="search"
            aria-label="Search time zones"
            placeholder="Search a city or region"
            className="mb-2 h-11 text-base"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {found.length === 0 && <p className="px-3 py-2 text-muted-foreground">No time zone matches. Try a city, such as Lisbon.</p>}
          {found.map((zone) => (
            <SheetOption
              key={zone}
              selected={zone === value}
              onClick={() => {
                onChange(zone)
                setOpen(false)
              }}
            >
              {zoneName(zone)}
              <span className="ml-auto pr-2 text-sm text-muted-foreground">{offsets.get(zone)}</span>
            </SheetOption>
          ))}
        </Sheet>
      )}
    </>
  )
}

// A calendar in a popover on larger screens and in a sheet on phones. Days before today
// in the chosen time zone are disabled.
function DatePicker({ id, zone, value, onChange }: { id: string; zone: string; value: Date; onChange: (value: Date) => void }) {
  const [popover, setPopover] = useState(false)
  const [sheet, setSheet] = useState(false)
  const today = TZDate.tz(zone)
  const calendar = (close: () => void) => (
    <Calendar
      mode="single"
      required
      selected={value}
      defaultMonth={value}
      disabled={{ before: new Date(today.getFullYear(), today.getMonth(), today.getDate()) }}
      onSelect={(day) => {
        onChange(day)
        close()
      }}
    />
  )
  const label = value.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
  return (
    <>
      <Popover open={popover} onOpenChange={setPopover}>
        <PopoverTrigger render={<Button id={id} variant="outline" className="w-48! justify-between font-normal max-md:hidden" />}>
          {label}
          <ChevronDownIcon className="text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          {calendar(() => setPopover(false))}
        </PopoverContent>
      </Popover>
      <PhoneTrigger id={id} onClick={() => setSheet(true)}>
        {label}
      </PhoneTrigger>
      {sheet && (
        <Sheet title="Date" onClose={() => setSheet(false)}>
          <div className="flex justify-center">{calendar(() => setSheet(false))}</div>
        </Sheet>
      )}
    </>
  )
}

// The phone stand-in for a select: it reads as its label and its current value.
function PhoneTrigger({ id, onClick, children }: { id: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button
      id={`${id}-phone`}
      variant="outline"
      aria-haspopup="dialog"
      aria-labelledby={`${id}-label ${id}-phone`}
      className="h-11 w-full justify-between text-base font-normal md:hidden"
      onClick={onClick}
    >
      <span className="truncate">{children}</span>
      <ChevronDownIcon className="text-muted-foreground" />
    </Button>
  )
}

function SheetOption({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn("flex h-11 w-full items-center gap-2 rounded-md px-3 text-left text-base hover:bg-muted", selected && "bg-muted")}
    >
      {children}
      <CheckIcon className={cn("size-4 shrink-0", !selected && "invisible")} />
    </button>
  )
}
