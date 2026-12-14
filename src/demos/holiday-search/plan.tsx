import { RotateCcwIcon, SendIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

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
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

import { Facts } from "../agent-sandbox-runtime/parts"
import { QUESTIONS, STEPS, type Step, confirm, describe, puzzled, understand } from "./bot"
import { type Brief, FIRST_BRIEF, ORIGIN, found } from "./data"

export type Turn = { id: number; from: "you" | "bot"; text: string; done?: boolean }
export type Chat = { turns: Turn[]; step: Step | null }

const ask = (id: number, step: Step): Turn => ({ id, from: "bot", text: QUESTIONS[step].ask })

// The conversation that set up the sample search, so the app opens with results.
export const FIRST_CHAT: Chat = {
  step: null,
  turns: STEPS.flatMap((step, i): Turn[] => {
    const next = STEPS[i + 1]
    return [
      ...(i === 0 ? [ask(0, step)] : []),
      { id: i * 2 + 1, from: "you", text: describe[step](FIRST_BRIEF) },
      {
        id: i * 2 + 2,
        from: "bot",
        text: next ? `${confirm(step, FIRST_BRIEF)} ${QUESTIONS[next].ask}` : confirm(step, FIRST_BRIEF),
        done: !next,
      },
    ]
  }),
}
// The sample's first answers read as people type them.
FIRST_CHAT.turns[1].text = "30 Dec to 2 Jan"
FIRST_CHAT.turns[3].text = "8 of us and a dog"
FIRST_CHAT.turns[5].text = "Ardennes or Eifel"
FIRST_CHAT.turns[7].text = "€1,800"
FIRST_CHAT.turns[9].text = "A fireplace, walks from the door, a big table. A sauna would be nice."

// The Plan section: the bot sets up the search in a chat, built from the AI Elements in
// shadcn/ui. The search so far shows beside it on wide screens.
export function Plan({
  chat,
  brief,
  onChat,
  onBrief,
  onShowHomes,
}: {
  chat: Chat
  brief: Brief
  onChat: (chat: Chat) => void
  onBrief: (brief: Brief) => void
  onShowHomes: () => void
}) {
  const [draft, setDraft] = useState("")
  const [thinking, setThinking] = useState(false)
  const latest = useRef(chat)
  latest.current = chat
  const input = useRef<HTMLTextAreaElement>(null)
  // After the bot answers, the cursor goes back to the message box; never on first load,
  // where it would open the keyboard on a phone.
  const answered = useRef(false)
  useEffect(() => {
    if (thinking) answered.current = true
    else if (answered.current) input.current?.focus({ preventScroll: true })
  }, [thinking])

  const last = chat.turns.at(-1)
  const options = last?.from === "bot" && chat.step && !thinking ? QUESTIONS[chat.step].options : []

  const send = (text: string) => {
    if (text.trim() === "" || thinking) return
    const step = chat.step
    const turns = [...chat.turns, { id: chat.turns.length, from: "you" as const, text }]
    onChat({ ...chat, turns })
    setDraft("")
    // The bot answers within a second; the form locks and shows it typing meanwhile.
    setThinking(true)
    setTimeout(() => {
      const patch = understand(text, brief, step)
      const id = turns.length
      if (!patch) {
        onChat({ step, turns: [...turns, { id, from: "bot", text: puzzled(step) }] })
      } else {
        const next = { ...brief, ...patch }
        const following = step ? (STEPS[STEPS.indexOf(step) + 1] ?? null) : null
        onBrief(next)
        onChat({
          step: following,
          turns: [
            ...turns,
            {
              id,
              from: "bot",
              text: following ? `${confirm(step, next)} ${QUESTIONS[following].ask}` : confirm(step, next),
              done: !following,
            },
          ],
        })
      }
      setThinking(false)
    }, 600)
  }

  return (
    <div className="flex h-full min-h-0 gap-8">
      <section aria-label="Chat with the search bot" className="flex min-h-0 min-w-0 flex-1 flex-col rounded-lg bg-card shadow-xs">
        <div className="flex items-center gap-2 px-4 pt-3 @md:px-6">
          <h1 className="text-sm font-label">Set up the search</h1>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            disabled={thinking}
            onClick={() => onChat({ step: "dates", turns: [ask(0, "dates")] })}
          >
            <RotateCcwIcon /> Start over
          </Button>
        </div>
        <MessageScrollerProvider autoScroll>
          <MessageScroller className="min-h-0 flex-1">
            <MessageScrollerViewport aria-label="Conversation" className="px-4 pt-4 @md:px-6">
              <MessageScrollerContent className="pb-4">
                {chat.turns.map((turn) => (
                  <MessageScrollerItem key={turn.id} messageId={String(turn.id)}>
                    <Message align={turn.from === "you" ? "end" : "start"}>
                      <MessageContent>
                        <MessageHeader>{turn.from === "you" ? "You" : "Search bot"}</MessageHeader>
                        <Bubble variant={turn.from === "you" ? "default" : "muted"}>
                          <BubbleContent>{turn.text}</BubbleContent>
                        </Bubble>
                        {turn.done && turn.id === last?.id && (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              onClick={found(brief).length > 0 ? onShowHomes : () => input.current?.focus({ preventScroll: true })}
                            >
                              {found(brief).length > 0 ? "View homes" : "Review search"}
                            </Button>
                          </div>
                        )}
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
                {thinking && (
                  <MessageScrollerItem messageId="thinking">
                    <Message>
                      <MessageContent>
                        <Bubble variant="muted">
                          <BubbleContent>
                            <Spinner aria-label="The bot is typing" />
                          </BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
        {options.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 @md:px-6" aria-label="Suggested answers" role="group">
            {options.map((option) => (
              <Button key={option} variant="outline" size="sm" onClick={() => send(option)}>
                {option}
              </Button>
            ))}
          </div>
        )}
        <form
          className="flex items-end gap-2 p-4 @md:px-6"
          onSubmit={(event) => {
            event.preventDefault()
            send(draft)
          }}
        >
          <Textarea
            ref={input}
            aria-label="Message"
            placeholder={chat.step ? `For example: ${QUESTIONS[chat.step].example}` : "Change the dates, group, region, budget or wishes"}
            value={draft}
            disabled={thinking}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                send(draft)
              }
            }}
            className="min-h-10 flex-1"
          />
          <Button type="submit" size="icon-lg" aria-label="Send" disabled={thinking}>
            <SendIcon />
          </Button>
        </form>
      </section>
      <aside aria-label="Your search" className="hidden w-72 shrink-0 content-start gap-3 @4xl:grid">
        <h2 className="font-label">Your search</h2>
        <Facts
          items={[
            ["Dates", describe.dates(brief)],
            ["Group", describe.group(brief)],
            ["Region", describe.region(brief)],
            ["Drive from", ORIGIN],
            ["Budget", describe.budget(brief)],
            ["Wishes", describe.wishes(brief)],
          ]}
        />
        <p className="text-xs text-faint">Tell the bot to change any of these, such as “make it 10 people”.</p>
      </aside>
    </div>
  )
}
