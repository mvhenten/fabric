import type { ReactNode } from "react"

// A reference to another item of the app. It is a real link: it opens in a new tab and its
// address copies. A plain click changes the address without a page load, and the app reads
// it the way it reads Back. The row around the link stays closed.
export function ItemLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="text-link hover:underline"
      onClick={(event) => {
        event.stopPropagation()
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        window.history.pushState(null, "", href)
        window.dispatchEvent(new PopStateEvent("popstate"))
      }}
    >
      {children}
    </a>
  )
}
