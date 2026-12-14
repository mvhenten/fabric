import type { ComponentProps } from "react"
import { cn } from "cn"

import { describeTrend, segmentPath, sparklineSegments, type SparklineValue } from "@/lib/sparkline"

// The viewBox the line is drawn in; the SVG stretches to its container, so the
// parent sets the real size with a class such as "h-8 w-32".
const VIEW_WIDTH = 100
const VIEW_HEIGHT = 32

// A tiny inline trend line with no axes, for a table cell or a tile. The line
// is decorative on its own, so the trend in words is the text alternative:
// it is the accessible name, and callers can show it beside the line.
// Missing values leave a gap in the line; a single point draws a dot.
export function Sparkline({
  data,
  color = "var(--fabric-accent)",
  strokeWidth = 1.5,
  label,
  className,
  ...props
}: ComponentProps<"span"> & {
  data: SparklineValue[]
  color?: string
  strokeWidth?: number
  label?: string
}) {
  const segments = sparklineSegments(data, VIEW_WIDTH, VIEW_HEIGHT)
  const text = label ?? describeTrend(data)
  return (
    <span role="img" aria-label={text} className={cn("inline-flex", className)} {...props}>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="none"
        className="block h-full w-full overflow-visible"
      >
        {segments.map((segment, i) =>
          segment.length === 1 ? (
            <circle key={i} cx={segment[0][0]} cy={segment[0][1]} r={strokeWidth} fill={color} />
          ) : (
            <path
              key={i}
              d={segmentPath(segment)}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ),
        )}
      </svg>
    </span>
  )
}
