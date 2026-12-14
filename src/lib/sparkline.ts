// The logic behind the sparkline component: turning an array of numbers into
// SVG line segments, and stating the trend in words as the text alternative.

export type SparklineValue = number | null | undefined

export type SparklinePoint = [x: number, y: number]

const isPresent = (value: SparklineValue): value is number =>
  typeof value === "number" && Number.isFinite(value)

const round = (n: number) => Math.round(n * 100) / 100

// Splits the data into line segments across the given viewBox size. A missing
// value (null, undefined or NaN) breaks the line: each run of present values
// becomes one segment, so a gap shows as a gap. A single point stays a
// one-point segment, which the component draws as a dot. A flat series sits on
// the middle line instead of dividing by zero.
export function sparklineSegments(
  data: SparklineValue[],
  width: number,
  height: number,
  padding = 1,
): SparklinePoint[][] {
  const present = data.filter(isPresent)
  if (present.length === 0) return []

  const min = Math.min(...present)
  const max = Math.max(...present)
  const span = max - min
  const innerWidth = Math.max(width - padding * 2, 0)
  const innerHeight = Math.max(height - padding * 2, 0)
  const step = data.length > 1 ? innerWidth / (data.length - 1) : 0
  const y = (value: number) =>
    padding + (span === 0 ? innerHeight / 2 : ((max - value) / span) * innerHeight)

  const segments: SparklinePoint[][] = []
  let current: SparklinePoint[] = []
  data.forEach((value, i) => {
    if (!isPresent(value)) {
      if (current.length > 0) segments.push(current)
      current = []
      return
    }
    current.push([round(padding + i * step), round(y(value))])
  })
  if (current.length > 0) segments.push(current)
  return segments
}

// The SVG path for one segment.
export function segmentPath(segment: SparklinePoint[]): string {
  return segment.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ")
}

const numbers = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 })

// States the trend in words, for the sparkline's text alternative: the line is
// decorative on its own. Missing values are skipped; the trend compares the
// first and the last present value.
export function describeTrend(data: SparklineValue[]): string {
  const present = data.filter(isPresent)
  if (present.length === 0) return "No data"
  const first = present[0]
  const last = present[present.length - 1]
  if (present.length === 1) return `One data point: ${numbers.format(first)}`
  if (last > first) return `Up from ${numbers.format(first)} to ${numbers.format(last)}`
  if (last < first) return `Down from ${numbers.format(first)} to ${numbers.format(last)}`
  return `Steady at ${numbers.format(first)}`
}
