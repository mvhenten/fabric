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
