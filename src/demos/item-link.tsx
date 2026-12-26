import type { ReactNode } from "react"

// A reference to another item of the app. It is a real link: it opens in a new tab and its
// address copies. A plain click changes the address without a page load, and the app reads
// it the way it reads Back. The row around the link stays closed.
export function ItemLink({ to, children }: { to: Record<string, string>; children: ReactNode }) {
  const href = `?${new URLSearchParams(to)}`
  return (
    <a
      href={href}
      className="text-link hover:underline"
      onClick={(event) => {
        event.stopPropagation()
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        // Like any link, one to the address the user is on adds no history entry.
        window.history[href === window.location.search ? "replaceState" : "pushState"](null, "", href)
        window.dispatchEvent(new PopStateEvent("popstate"))
      }}
    >
      {children}
    </a>
  )
}
