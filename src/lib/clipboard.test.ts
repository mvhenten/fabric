import assert from "node:assert/strict"
import { test } from "node:test"

import { copyText } from "./clipboard.ts"

test("copyText writes through the Clipboard API when it is available", async () => {
  const written: string[] = []
  const ok = await copyText("sk-fabric-123", {
    clipboard: {
      writeText: async (text) => {
        written.push(text)
      },
    },
  })
  assert.equal(ok, true)
  assert.deepEqual(written, ["sk-fabric-123"])
})

test("copyText falls back to a hidden textarea when the Clipboard API refuses", async () => {
  const calls: string[] = []
  let selected = false
  const area = {
    value: "",
    style: {} as Record<string, string>,
    setAttribute: (name: string, value: string) => calls.push(`set:${name}=${value}`),
    select: () => {
      selected = true
    },
  }
  const doc = {
    createElement: () => area,
    body: {
      appendChild: () => calls.push("append"),
      removeChild: () => calls.push("remove"),
    },
    execCommand: (command: string) => {
      calls.push(command)
      return true
    },
  }
  const ok = await copyText("whsec_abc", {
    clipboard: {
      writeText: async () => {
        throw new Error("denied")
      },
    },
    doc: doc as unknown as Document,
  })
  assert.equal(ok, true)
  assert.equal(area.value, "whsec_abc")
  assert.equal(selected, true)
  assert.deepEqual(calls, ["set:readonly=", "set:aria-hidden=true", "append", "copy", "remove"])
})

test("copyText resolves false when the fallback also fails", async () => {
  const doc = {
    createElement: () => ({ value: "", style: {}, setAttribute: () => {}, select: () => {} }),
    body: { appendChild: () => {}, removeChild: () => {} },
    execCommand: () => false,
  }
  const ok = await copyText("anything", { doc: doc as unknown as Document })
  assert.equal(ok, false)
})

test("copyText resolves false when no clipboard is available at all", async () => {
  const ok = await copyText("anything", { clipboard: undefined, doc: undefined })
  assert.equal(ok, false)
})
