import { createContext, memo, type ReactNode, useContext } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkBreaks from "remark-breaks"
import remarkGfm from "remark-gfm"

import { cn } from "cn"

const PLUGINS = [remarkGfm, remarkBreaks]
// The arrow back from a footnote would be a link within the page, which the text can't have.
const FOOTNOTES = { footnoteBackContent: " " }

// Only web and mail links open. A script or a path stays plain text.
const safeUrl = (url: string) => (/^(https?:\/\/|mailto:)/i.test(url) ? url : "")

// A tint of the text's own colour, so it shows on every bubble.
const INSET = "rounded-md bg-[color-mix(in_srgb,currentColor_7%,transparent)]"
const HEADING = "text-[1em] font-semibold"
const LIST =
  "grid grid-cols-[minmax(0,1fr)] gap-1 pl-5 marker:text-[color-mix(in_srgb,currentColor_60%,transparent)]"

const InLink = createContext(false)

// An app may give its links a 44px tap area; within a sentence that would break the line.
function MarkdownLink({ href, children }: { href?: string; children?: ReactNode }) {
  const inLink = useContext(InLink)
  if (!href || inLink) return children
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline min-h-0 min-w-0 underline decoration-[color-mix(in_srgb,currentColor_45%,transparent)] underline-offset-3 hover:decoration-current"
    >
      <InLink value={true}>{children}</InLink>
    </a>
  )
}

const COMPONENTS: Components = {
  h1: ({ children }) => <h3 className="mt-2 text-body font-semibold first:mt-0">{children}</h3>,
  h2: ({ children }) => <h3 className="mt-2 text-body font-semibold first:mt-0">{children}</h3>,
  h3: ({ children }) => <h4 className={cn(HEADING, "mt-1 first:mt-0")}>{children}</h4>,
  h4: ({ children }) => <h5 className={HEADING}>{children}</h5>,
  h5: ({ children }) => <h6 className={HEADING}>{children}</h6>,
  h6: ({ children }) => <h6 className={HEADING}>{children}</h6>,
  a: MarkdownLink,
  img: ({ src, alt }) => <MarkdownLink href={typeof src === "string" ? src : undefined}>{alt || "Image"}</MarkdownLink>,
  ul: ({ children }) => <ul className={cn(LIST, "list-disc")}>{children}</ul>,
  ol: ({ children, start }) => (
    <ol start={start} className={cn(LIST, "list-decimal")}>
      {children}
    </ol>
  ),
  // The checkbox of a task takes the place of the bullet.
  li: ({ children, className }) => (
    <li className={cn("space-y-1 [&>ol]:mt-1 [&>ul]:mt-1", className === "task-list-item" && "-ml-5 list-none")}>{children}</li>
  ),
  blockquote: ({ children }) => (
    <blockquote className="grid grid-cols-[minmax(0,1fr)] gap-2 pl-4 opacity-80">{children}</blockquote>
  ),
  hr: () => <div className="h-1" />,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  code: ({ children }) => (
    <code className={cn(INSET, "px-1 py-0.5 font-mono text-[0.86em] in-[pre]:bg-transparent in-[pre]:p-0")}>{children}</code>
  ),
  pre: ({ children }) => (
    <pre className={cn(INSET, "overflow-x-auto px-3 py-2.5 font-mono text-[0.93em] leading-relaxed")}>{children}</pre>
  ),
  table: ({ children }) => (
    <div className={cn(INSET, "w-fit max-w-full overflow-x-auto px-1 py-1.5")}>
      <table className="border-collapse text-[0.93em] tabular-nums">{children}</table>
    </div>
  ),
  th: ({ children, style }) => (
    <th style={style} className="px-2.5 py-1 text-left font-medium whitespace-nowrap opacity-75">
      {children}
    </th>
  ),
  td: ({ children, style }) => (
    <td style={style} className="min-w-20 px-2.5 py-1 align-top wrap-normal">
      {children}
    </td>
  ),
}

// Markdown from an agent or a user, which is not trusted: HTML shows as text, only web
// and mail links open, and an image is a link, so the text never loads anything by
// itself. A wide table or code block scrolls inside itself.
export const Markdown = memo(function Markdown({ children }: { children: string }) {
  return (
    <div data-slot="markdown" className="grid grid-cols-[minmax(0,1fr)] gap-2.5 wrap-break-word">
      <ReactMarkdown
        remarkPlugins={PLUGINS}
        remarkRehypeOptions={FOOTNOTES}
        urlTransform={safeUrl}
        components={COMPONENTS}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
})
