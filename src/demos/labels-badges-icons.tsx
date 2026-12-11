import { CircleAlertIcon, CircleCheckIcon, ClockIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"

// Labels and badges are shadcn's components as they come; icons are Lucide.
export default function LabelsBadgesIconsSample() {
  return (
    <div className="flex flex-wrap items-center gap-2 p-6">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <span className="tint flex items-center gap-1 rounded-full px-2 py-0.5 text-xs [--c:var(--fabric-good)]">
        <CircleCheckIcon className="size-3.5" /> Done
      </span>
      <span className="tint flex items-center gap-1 rounded-full px-2 py-0.5 text-xs [--c:var(--fabric-warn)]">
        <ClockIcon className="size-3.5" /> Waiting
      </span>
      <span className="tint flex items-center gap-1 rounded-full px-2 py-0.5 text-xs [--c:var(--fabric-bad)]">
        <CircleAlertIcon className="size-3.5" /> Failed
      </span>
    </div>
  )
}
