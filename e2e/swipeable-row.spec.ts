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
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] })
  for (let i = 1; i <= 10; i++)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (dx * i) / 10, y: from.y }] })
  return { end: (type: "touchEnd" | "touchCancel") => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: [] }) }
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

for (const [when, first] of [["with two fingers at once", 0], ["that starts halfway a swipe", -120]] as const) {
  test(`a pinch ${when} zooms and moves no message, and neither does a pan after it`, async ({ page }) => {
    const box = (await row(page).boundingBox())!
    const y = box.y + box.height / 2
    const x = box.x + box.width / 2
    const cdp = await page.context().newCDPSession(page)
    const send = (type: "touchStart" | "touchMove" | "touchEnd", ...xs: number[]) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: xs.map((x, id) => ({ x, y, id })) })
    await send("touchStart", x)
    for (let dx = 0; dx > first; dx -= 10) await send("touchMove", x + dx)
    await send("touchStart", x + first, x + 20)
    for (let apart = 0; apart <= 130; apart += 10) await send("touchMove", x + Math.max(first - apart, -180), x + 20 + apart)
    await send("touchEnd")
    await expect.poll(() => page.evaluate(() => window.visualViewport!.scale)).toBeGreaterThan(1.5)
    await expect(page.getByRole("status")).toBeEmpty()

    const panned = () => page.evaluate(() => window.visualViewport!.offsetLeft)
    const before = await panned()
    await send("touchStart", x + 100)
    for (let dx = 100; dx >= -60; dx -= 10) await send("touchMove", x + dx)
    await send("touchEnd")
    await expect.poll(panned).toBeGreaterThan(before + 20)
    await expect(page.getByRole("status")).toBeEmpty()

    await row(page).getByRole("button", { name: /^Archive/ }).tap()
    await expect(page.getByRole("status")).toContainText("Moved to Archive")
  })
}
