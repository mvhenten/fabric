import { useEffect, useState } from "react"

// What a shared link opens (rule 8): the section, folder, search, filter, sort, page,
// the selected message or event, and the calendar's week. Open panels stay out.
export type Section = "mail" | "calendar"

const read = () => new URLSearchParams(window.location.search)

export function useUrlState() {
  const [params, setParams] = useState(read)
  useEffect(() => {
    const sync = () => setParams(read())
    window.addEventListener("popstate", sync)
    return () => window.removeEventListener("popstate", sync)
  }, [])

  // Typing into a search replaces the history entry; everything else adds one, so
  // Back works the way people expect.
  const navigate = (patch: Record<string, string | number | null>, { replace = false } = {}) => {
    const next = read()
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "" || value === 0) next.delete(key)
      else next.set(key, String(value))
    }
    const url = `${window.location.pathname}${next.size ? `?${next}` : ""}`
    if (replace) window.history.replaceState(null, "", url)
    else window.history.pushState(null, "", url)
    setParams(next)
  }

  return { params, navigate }
}
