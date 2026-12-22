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
