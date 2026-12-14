import assert from "node:assert/strict"
import { test } from "node:test"

import { describeTrend, segmentPath, sparklineSegments } from "./sparkline.ts"

test("sparklineSegments maps values across the width, high values at the top", () => {
  assert.deepEqual(sparklineSegments([0, 5, 10], 100, 20, 0), [
    [
      [0, 20],
      [50, 10],
      [100, 0],
    ],
  ])
})

test("sparklineSegments keeps a flat series on the middle line", () => {
  assert.deepEqual(sparklineSegments([7, 7, 7], 100, 20, 0), [
    [
      [0, 10],
      [50, 10],
      [100, 10],
    ],
  ])
})

test("sparklineSegments pads the line off the edges", () => {
  assert.deepEqual(sparklineSegments([0, 10], 102, 22, 1), [
    [
      [1, 21],
      [101, 1],
    ],
  ])
})

test("sparklineSegments breaks the line at missing values", () => {
  assert.deepEqual(sparklineSegments([1, null, 2, undefined, Number.NaN, 3], 40, 10, 0), [
    [[0, 10]],
    [[16, 5]],
    [[32, 0]],
  ])
})

test("sparklineSegments keeps a single point as a one-point segment", () => {
  assert.deepEqual(sparklineSegments([5], 100, 20, 0), [[[0, 10]]])
})

test("sparklineSegments returns nothing without present values", () => {
  assert.deepEqual(sparklineSegments([], 100, 20, 0), [])
  assert.deepEqual(sparklineSegments([null, undefined], 100, 20, 0), [])
})

test("segmentPath draws one move and lines", () => {
  assert.equal(segmentPath([[0, 10], [20, 5], [40, 0]]), "M0,10 L20,5 L40,0")
  assert.equal(segmentPath([[0, 10]]), "M0,10")
})

test("describeTrend says how the series moved", () => {
  assert.equal(describeTrend([3, 9]), "Up from 3 to 9")
  assert.equal(describeTrend([9, 3]), "Down from 9 to 3")
  assert.equal(describeTrend([7, 7]), "Steady at 7")
})

test("describeTrend skips missing values", () => {
  assert.equal(describeTrend([1, null, 4, undefined]), "Up from 1 to 4")
})

test("describeTrend covers a single point and no data", () => {
  assert.equal(describeTrend([5]), "One data point: 5")
  assert.equal(describeTrend([null]), "No data")
  assert.equal(describeTrend([]), "No data")
})

test("describeTrend formats the numbers for the locale", () => {
  assert.equal(describeTrend([2000, 2500.5]), "Up from 2,000 to 2,500.5")
})
