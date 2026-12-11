import assert from "node:assert/strict"
import { test } from "node:test"

import { describeChange } from "./format.ts"

test("describeChange says how a number moved", () => {
  assert.equal(describeChange(42, 36, "month", "en"), "6 more than last month")
  assert.equal(describeChange(3, 5, "week", "en"), "2 fewer than last week")
  assert.equal(describeChange(7, 7, "week", "en"), "Same as last week")
})

test("describeChange formats the amount for the locale", () => {
  assert.equal(describeChange(2500, 0, "year", "nl"), "2.500 more than last year")
})
