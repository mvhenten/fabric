import { expect, test, type Page } from "@playwright/test"

test.skip(({ isMobile }) => !isMobile, "phone only")

test.beforeEach(async ({ page }) => {
  await page.goto("/samples/swipeable-row/")
})

const row = (page: Page) => page.getByRole("listitem").filter({ hasText: "Trip photos" })

// Real touch input through the Chrome DevTools Protocol. The finger stays down until
// `end` lifts it or the system takes the touch over.
async function drag(page: Page, dx: number) {
  const box = (await row(page).boundingBox())!
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...from, id: 0 }] })
  for (let i = 1; i <= 10; i++)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (dx * i) / 10, y: from.y, id: 0 }] })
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

const left = async (page: Page) => (await page.getByText("Trip photos", { exact: true }).boundingBox())!.x

for (const [dx, folder] of [[150, "Archive"], [-150, "Trash"]] as const) {
  test(`a row dragged ${dx}px follows the finger and moves to ${folder} on release`, async ({ page }) => {
    const start = await left(page)
    const finger = await drag(page, dx)
    // The first few pixels only tell a drag from a tap.
    await expect.poll(async () => Math.abs((await left(page)) - start - dx)).toBeLessThan(5)
    await expect(page.getByRole("status")).toBeEmpty()

    await finger.end("touchEnd")
    await expect(page.getByRole("status")).toContainText(`Moved to ${folder}`)
    await expect(row(page)).toBeHidden()

    await page.getByRole("button", { name: "Undo" }).tap()
    await expect.poll(() => left(page)).toBe(start)
  })
}

for (const [what, dx, end] of [["let go too early", 80, "touchEnd"], ["taken over by the system", 150, "touchCancel"]] as const) {
  test(`a row ${what} slides back and does nothing`, async ({ page }) => {
    const start = await left(page)
    const finger = await drag(page, dx)
    await expect.poll(() => left(page)).toBeGreaterThan(start + 60)
    await finger.end(end)
    await expect.poll(() => left(page)).toBe(start)
    await expect(page.getByRole("status")).toBeEmpty()

    await row(page).getByRole("button", { name: /^Archive/ }).tap()
    await expect(page.getByRole("status")).toContainText("Moved to Archive")
  })
}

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
  await expect(page.getByRole("status")).toBeEmpty()
  await expect(row(page)).toBeVisible()
})

test("a tap on Undo right after a quick swipe counts", async ({ page }) => {
  const finger = await drag(page, 150)
  await finger.end("touchEnd")
  const undo = (await page.getByRole("button", { name: "Undo" }).boundingBox())!
  await touchTap(page, { x: undo.x + undo.width / 2, y: undo.y + undo.height / 2 })
  await expect(row(page)).toBeVisible()
})

// Each pinch moves the finger on the row more than far enough to act.
for (const [when, swiped, first, second] of [
  ["with two fingers at once", [-40], [-40, -160], [40, 60]],
  ["halfway a swipe", [0, -40, -80, -120], [-120, -120], [-40, 80]],
] as const) {
  test(`a pinch ${when} zooms and moves no message, and neither does a pan after it`, async ({ page }) => {
    const box = (await row(page).boundingBox())!
    const y = box.y + box.height / 2
    const x = box.x + box.width / 2
    const cdp = await page.context().newCDPSession(page)
    const send = (type: "touchStart" | "touchMove" | "touchEnd", ...xs: number[]) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: xs.map((x, id) => ({ x, y, id })) })
    await send("touchStart", x + swiped[0])
    for (const dx of swiped.slice(1)) await send("touchMove", x + dx)
    for (let i = 0; i <= 10; i++) {
      const at = ([from, to]: readonly [number, number]) => x + from + ((to - from) * i) / 10
      await send(i === 0 ? "touchStart" : "touchMove", at(first), at(second))
    }
    await send("touchEnd")
    await expect.poll(() => page.evaluate(() => window.visualViewport!.scale)).toBeGreaterThan(2)
    await expect(page.getByRole("status")).toBeEmpty()

    // Touch points on a zoomed page count from the edge of the part in view.
    const panned = () => page.evaluate(() => window.visualViewport!.offsetLeft)
    const before = await panned()
    await send("touchStart", 150)
    for (let to = 148; to >= 10; to -= 2) await send("touchMove", to)
    await send("touchEnd")
    await expect.poll(panned).toBeGreaterThan(before + 20)
    await expect(page.getByRole("status")).toBeEmpty()

    const archive = await row(page).getByRole("button", { name: /^Archive/ }).evaluate((button) => {
      const { x, y, width, height } = button.getBoundingClientRect()
      return { x: x + width / 2 - window.visualViewport!.offsetLeft, y: y + height / 2 - window.visualViewport!.offsetTop }
    })
    await touchTap(page, archive)
    await expect(page.getByRole("status")).toContainText("Moved to Archive")
  })
}
