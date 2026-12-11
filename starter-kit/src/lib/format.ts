// Plain logic lives in .ts files with no JSX, so node:test runs it without a build step.

// "6 more than last month": the change a number tile shows, in the reader's locale.
export function describeChange(current: number, previous: number, period: string, locale?: string): string {
  const delta = current - previous
  const amount = new Intl.NumberFormat(locale).format(Math.abs(delta))
  if (delta === 0) return `Same as last ${period}`
  return `${amount} ${delta > 0 ? "more" : "fewer"} than last ${period}`
}
