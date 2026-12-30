import { SendIcon } from "lucide-react"
import { useState } from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Fold } from "@/components/ui/fold"
import { Markdown } from "@/components/ui/markdown"
import { Message, MessageContent, MessageHeader } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { Textarea } from "@/components/ui/textarea"

type Turn = { id: string; from: "you" | "agent"; text: string }

const BRIEF = `Find out why two projects went **over budget** this month, and tell me what to do about it.

## What we know

- Billing revamp planned 120 hours and used 164.
- Search cleanup planned 40 hours and used 52.
- Both plans were made before the new test environment.

## What I want to know

1. Which tasks took longer than planned?
2. Was the plan wrong, or did the work grow?
3. What should change before the next plan?

Leave out the hours of people on leave. Put the numbers in a table, and keep the answer short.`

const ANSWER = `Both projects grew after the plan was made. The new **test environment** explains most of the extra hours.

| Project | Planned | Used | Over | Largest task | Reason |
| --- | ---: | ---: | ---: | --- | --- |
| Billing revamp | 120 h | 164 h | 44 h | Move invoices | The work grew |
| Search cleanup | 40 h | 52 h | 12 h | Rebuild the index | The plan was too low |

### What to change

- Add the test environment to every plan. The [Projects table](https://fabric.technischepartij.nl/components/table-view/) shows which plans lack it.
- Plan \`Move invoices\` as its own project.

This command lists the hours per task:

\`\`\`sh
hours report --project "Billing revamp" --project "Search cleanup" --from 2026-12-01 --group-by task
\`\`\``

const FIRST: Turn[] = [
  { id: "1", from: "you", text: BRIEF },
  { id: "2", from: "agent", text: ANSWER },
]

// Every chat or agent interface uses the AI Elements that ship inside shadcn/ui:
// Message, Bubble and Message Scroller. Markdown draws the text, and Fold keeps a long
// prompt short.
export default function ChatSample() {
  const [turns, setTurns] = useState(FIRST)
  const [draft, setDraft] = useState("")
  const send = () => {
    if (draft.trim() === "") return
    const id = String(turns.length + 1)
    setTurns((all) => [
      ...all,
      { id, from: "you", text: draft },
      { id: `${id}-reply`, from: "agent", text: "This demo uses sample replies." },
    ])
    setDraft("")
  }
  return (
    <div className="flex h-[420px] flex-col">
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport aria-label="Conversation" className="px-6 pt-6">
            <MessageScrollerContent>
              {turns.map((turn) => (
                <MessageScrollerItem key={turn.id} messageId={turn.id}>
                  <Message align={turn.from === "you" ? "end" : "start"}>
                    <MessageContent>
                      <MessageHeader>{turn.from === "you" ? "You" : "Agent"}</MessageHeader>
                      <Bubble variant={turn.from === "you" ? "default" : "muted"}>
                        <BubbleContent>
                          {turn.from === "you" ? (
                            <Fold lines={8} more="Show the whole prompt">
                              <Markdown>{turn.text}</Markdown>
                            </Fold>
                          ) : (
                            <Markdown>{turn.text}</Markdown>
                          )}
                        </BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <form
        className="flex items-end gap-2 p-4"
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <Textarea
          aria-label="Message"
          placeholder="Ask about your projects"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              send()
            }
          }}
          className="min-h-10 flex-1"
        />
        <Button type="submit" size="icon-lg" aria-label="Send">
          <SendIcon />
        </Button>
      </form>
    </div>
  )
}
