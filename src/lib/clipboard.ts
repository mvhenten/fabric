// Writing a value to the clipboard. The Clipboard API needs a secure context,
// so when it is missing or refuses, we fall back to a hidden textarea and
// document.execCommand("copy"). copyText resolves false when neither works, so
// the caller can offer a manual copy. The optional deps make the paths testable
// outside a browser.

export type ClipboardLike = { writeText(text: string): Promise<void> }
export type DocumentLike = Pick<Document, "createElement" | "body" | "execCommand">

export async function copyText(text: string, deps: { clipboard?: ClipboardLike; doc?: DocumentLike } = {}): Promise<boolean> {
  const clipboard = deps.clipboard ?? (typeof navigator === "undefined" ? undefined : navigator.clipboard)
  if (clipboard !== undefined && (typeof window === "undefined" || window.isSecureContext)) {
    try {
      await clipboard.writeText(text)
      return true
    } catch {
      // A denied permission falls through to the legacy path.
    }
  }

  const doc = deps.doc ?? (typeof document === "undefined" ? undefined : document)
  if (doc === undefined) return false

  const area = doc.createElement("textarea") as HTMLTextAreaElement
  area.value = text
  area.setAttribute("readonly", "")
  area.setAttribute("aria-hidden", "true")
  area.style.position = "fixed"
  area.style.opacity = "0"
  doc.body.appendChild(area)
  area.select()
  let copied = false
  try {
    copied = doc.execCommand("copy")
  } catch {
    copied = false
  }
  doc.body.removeChild(area)
  return copied
}
