import { SendIcon } from "lucide-react"
import { useState } from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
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

const FIRST: Turn[] = [
  { id: "1", from: "you", text: "Which pages use the Table layout?" },
  { id: "2", from: "agent", text: "Projects, People and Invoices. Each has more than ten rows and a filter panel." },
]

// Every chat or agent interface uses the AI Elements that ship inside shadcn/ui:
// Message, Bubble and Message Scroller.
export default function ChatSample() {
  const [turns, setTurns] = useState(FIRST)
  const [draft, setDraft] = useState("")
  const send = () => {
    if (draft.trim() === "") return
    const id = String(turns.length + 1)
    setTurns((all) => [
      ...all,
      { id, from: "you", text: draft },
      { id: `${id}-reply`, from: "agent", text: "This sample has no agent behind it, so it only echoes: " + draft },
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
                        <BubbleContent>{turn.text}</BubbleContent>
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
        className="flex items-end gap-2 border-t p-4"
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <Textarea
          aria-label="Message"
          placeholder="Ask about the design system"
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
