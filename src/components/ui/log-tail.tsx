import { ExternalLinkIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

// The last lines of a log in a monospace face. Long lines wrap, so the tail never
// scrolls sideways; it scrolls up and down inside itself. The label names it for
// screen readers, and the full log opens in a new tab.
export function LogTail({ lines, label, fullLogUrl }: { lines: string[]; label: string; fullLogUrl?: string }) {
  return (
    <figure className="grid gap-2">
      <figcaption className="sr-only">{label}</figcaption>
      <pre className="max-h-72 overflow-y-auto rounded-md bg-muted/60 p-3 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap">
        {lines.join("\n")}
      </pre>
      {fullLogUrl && (
        <Button
          variant="outline"
          size="sm"
          className="justify-self-start"
          render={<a href={fullLogUrl} target="_blank" rel="noreferrer" />}
        >
          Full log <ExternalLinkIcon aria-hidden />
        </Button>
      )}
    </figure>
  )
}
