import { expect, test, type Locator, type Page } from "@playwright/test"

test.skip(({ isMobile }) => !isMobile, "phone only")

test.beforeEach(async ({ page }) => {
  await page.goto("/samples/swipeable-row/")
})

const row = (page: Page) => page.getByRole("listitem").filter({ hasText: "Trip photos" })

// Real touch input through the Chrome DevTools Protocol. The finger stays down until
// `end` lifts it or the system takes the touch over.
async function drag(page: Page, dx: number, dy = 0) {
  const box = (await row(page).boundingBox())!
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...from, id: 0 }] })
  for (let i = 1; i <= 10; i++)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (dx * i) / 10, y: from.y + (dy * i) / 10, id: 0 }] })
  return {
    end: (type: "touchEnd" | "touchCancel") => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: [] }),
    // A second finger lands on the page below the list, and doesn't move.
    join: () =>
      cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: from.x + dx, y: from.y, id: 0 }, { x: from.x, y: from.y + 400, id: 1 }],
      }),
  }
}

// Playwright's own tap waits first, and misses on a zoomed page.
async function touchTap(page: Page, point: { x: number; y: number }) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
}

const middle = async (target: Locator) => {
  const { x, y, width, height } = (await target.boundingBox())!
  return { x: x + width / 2, y: y + height / 2 }
}

// The message left the list, and the tab of its new folder shows it. The keyboard opens
// the tab, because Playwright's tap misses on a zoomed page.
async function expectMoved(page: Page, folder: "Archive" | "Trash") {
  await expect(row(page)).toBeHidden()
  await page.getByRole("tab", { name: folder }).press("Enter")
  await expect(row(page)).toBeVisible()
}

const left = async (page: Page) => (await page.getByText("Trip photos", { exact: true }).boundingBox())!.x

for (const [dx, folder] of [[150, "Archive"], [-150, "Trash"]] as const) {
  test(`a row dragged ${dx}px follows the finger and moves to ${folder} on release`, async ({ page }) => {
    const start = await left(page)
    const finger = await drag(page, dx)
    // The first few pixels only tell a drag from a tap.
    await expect.poll(async () => Math.abs((await left(page)) - start - dx)).toBeLessThan(5)
    await expect(row(page)).toBeVisible()

    await finger.end("touchEnd")
    await expectMoved(page, folder)
    await expect.poll(() => left(page)).toBe(start)

    await row(page).getByRole("button", { name: /^Move to Inbox/ }).tap()
    await expect(row(page)).toBeHidden()
    await page.getByRole("tab", { name: "Inbox" }).tap()
    await expect(row(page)).toBeVisible()
  })
}

for (const [what, dx, end] of [["let go too early", 80, "touchEnd"], ["taken over by the system", 150, "touchCancel"]] as const) {
  test(`a row ${what} slides back and does nothing`, async ({ page }) => {
    const start = await left(page)
    const finger = await drag(page, dx)
    await expect.poll(() => left(page)).toBeGreaterThan(start + 60)
    await finger.end(end)
    await expect.poll(() => left(page)).toBe(start)
    await expect(row(page)).toBeVisible()

    await row(page).getByRole("button", { name: /^Archive/ }).tap()
    await expectMoved(page, "Archive")
  })
}

// A thumb scrolling back up turns around a point near the bottom right corner, so it starts
// sideways and ends downwards. Both arcs go further down than 96px sideways.
for (const [from, to] of [[235, 200], [240, 205]] as const) {
  test(`a scroll that curves from ${from} to ${to} degrees moves no message`, async ({ page }) => {
    const start = await left(page)
    const box = (await row(page).boundingBox())!
    const cdp = await page.context().newCDPSession(page)
    const at = (degrees: number) => {
      const [turn, first] = [degrees, from].map((angle) => (angle * Math.PI) / 180)
      return {
        x: box.x + box.width / 2 + 330 * (Math.cos(turn) - Math.cos(first)),
        y: box.y + box.height / 2 + 330 * (Math.sin(turn) - Math.sin(first)),
      }
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at(from)] })
    let furthest = start
    for (let degrees = from - 1; degrees >= to; degrees--) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [at(degrees)] })
      furthest = Math.min(furthest, await left(page))
    }
    // The row did follow the finger at first.
    expect(furthest).toBeLessThan(start - 20)
    await expect.poll(() => left(page)).toBe(start)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await expect(row(page)).toBeVisible()

    // The next tap counts.
    await touchTap(page, await middle(row(page).getByRole("button", { name: /^Archive/ })))
    await expectMoved(page, "Archive")
  })
}

test("a scroll that starts a little sideways scrolls the page", async ({ page }) => {
  await page.addStyleTag({ content: "body { min-height: 200vh }" })
  const { x, y } = await middle(row(page).getByText("Trip photos"))
  const cdp = await page.context().newCDPSession(page)
  const send = (type: "touchStart" | "touchMove" | "touchEnd", ...touchPoints: { x: number; y: number }[]) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints })
  // The list is near the top, so bring the row down to where a finger has room above it.
  await page.addStyleTag({ content: "ul { margin-top: 400px }" })
  await send("touchStart", { x, y: y + 400 })
  for (const dx of [2, 4, 6]) await send("touchMove", { x: x + dx, y: y + 400 })
  for (let up = 10; up <= 200; up += 10) await send("touchMove", { x: x + 6, y: y + 400 - up })
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100)
  await send("touchEnd")
  await expect(row(page)).toBeVisible()
})

test("a mouse drags no row", async ({ page }) => {
  const start = await left(page)
  const { x, y } = await middle(row(page))
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 150, y, { steps: 5 })
  expect(await left(page)).toBe(start)
  await page.mouse.up()
  await expect(row(page)).toBeVisible()
})

test("a swipe that drifts down still acts", async ({ page }) => {
  const finger = await drag(page, -150, 90)
  await finger.end("touchEnd")
  await expectMoved(page, "Trash")
})

test("a row slides back once a second finger joins, and no other input brings the drag back", async ({ page }) => {
  const start = await left(page)
  const fingers = await drag(page, 150)
  await expect.poll(() => left(page)).toBeGreaterThan(start + 60)
  await fingers.join()
  await expect.poll(() => left(page)).toBe(start)
  // A mouse press on the row, while the fingers are still down.
  await row(page).getByText("Trip photos").hover()
  await page.mouse.down()
  await fingers.end("touchEnd")
  await page.mouse.up()
  await expect(row(page)).toBeVisible()
})

test("a tap right after a quick swipe counts", async ({ page }) => {
  const finger = await drag(page, 150)
  await finger.end("touchEnd")
  await touchTap(page, await middle(page.getByRole("tab", { name: "Archive" })))
  await expect(row(page)).toBeVisible()
})

// Each pinch moves the finger on the row more than far enough to act.
for (const [when, swiped, first, second] of [
  ["with two fingers at once", [-40], [-40, -160], [40, 60]],
  ["halfway a swipe", [0, -40, -80, -120], [-120, -120], [-40, 80]],
] as const) {
  test(`a pinch ${when} zooms and moves no message, and neither does a pan after it`, async ({ page }) => {
    const start = await left(page)
    const box = (await row(page).boundingBox())!
    const y = box.y + box.height / 2
    const x = box.x + box.width / 2
    const cdp = await page.context().newCDPSession(page)
    const send = (type: "touchStart" | "touchMove" | "touchEnd", ...xs: number[]) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: xs.map((x, id) => ({ x, y, id })) })
    await send("touchStart", x + swiped[0])
    for (const dx of swiped.slice(1)) await send("touchMove", x + dx)
    if (swiped.length > 1) await expect.poll(() => left(page)).toBeLessThan(start - 60)
    for (let i = 0; i <= 10; i++) {
      const at = ([from, to]: readonly [number, number]) => x + from + ((to - from) * i) / 10
      await send(i === 0 ? "touchStart" : "touchMove", at(first), at(second))
    }
    await send("touchEnd")
    await expect.poll(() => page.evaluate(() => window.visualViewport!.scale)).toBeGreaterThan(2)
    await expect(row(page)).toBeVisible()

    // Touch points on a zoomed page count from the edge of the part in view.
    const panned = () => page.evaluate(() => window.visualViewport!.offsetLeft)
    // A tap while the page still glides only stops it, as on any page.
    const still = async () => {
      let last: number
      await expect
        .poll(async () => {
          const moved = (await panned()) !== last
          last = await panned()
          return moved
        })
        .toBe(false)
    }
    await still()
    const before = await panned()
    await send("touchStart", 150)
    for (let to = 148; to >= 10; to -= 2) await send("touchMove", to)
    await send("touchEnd")
    await expect.poll(panned).toBeGreaterThan(before + 20)
    await still()
    await expect(row(page)).toBeVisible()

    const archive = await row(page).getByRole("button", { name: /^Archive/ }).evaluate((button) => {
      const { x, y, width, height } = button.getBoundingClientRect()
      return { x: x + width / 2 - window.visualViewport!.offsetLeft, y: y + height / 2 - window.visualViewport!.offsetTop }
    })
    await touchTap(page, archive)
    await expectMoved(page, "Archive")
  })
}
