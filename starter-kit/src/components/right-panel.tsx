import { XIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "cn"

// The right-hand panel. It covers one third or two thirds of the page, and the page
// stays visible behind it. Clicking the page behind it closes it, like the close
// button. Only one panel is open at a time: the shell keeps a single "open panel" state.
// On a phone it opens as a full-screen page.
export function RightPanel({
  title,
  description,
  width = "third",
  onClose,
  children,
}: {
  title: string
  description?: string
  width?: "third" | "two-thirds"
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div className="fixed inset-0 z-40">
      <button type="button" aria-label="Close the panel" className="absolute inset-0 bg-scrim" onClick={onClose} />
      <aside
        aria-label={title}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full flex-col gap-4 overflow-y-auto bg-card p-6 shadow-float",
          width === "third" ? "md:w-1/3 md:min-w-96" : "md:w-2/3"
        )}
      >
        <header className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-title">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close"
            className="-m-1.5 size-11 desktop:m-0 desktop:size-8"
            onClick={onClose}
          >
            <XIcon />
          </Button>
        </header>
        {children}
      </aside>
    </div>
  )
}
