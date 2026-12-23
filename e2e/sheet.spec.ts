import { expect, test, type Page } from "@playwright/test"

const APP = "/demos/email-calendar/app/"

test.skip(({ isMobile }) => !isMobile, "phone only")

// Real touch input through the Chrome DevTools Protocol: Base UI follows touch events only.
async function finger(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page)
  let at = y
  // The events carry their own clock, so a slow machine doesn't turn a flick into a slow drag.
  let timestamp = Date.now() / 1000
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }], timestamp })
  return {
    async move(dy: number, { steps = 6, stepMs = 16 } = {}) {
      const from = at
      for (let i = 1; i <= steps; i++) {
        at = from + (dy * i) / steps
        timestamp += stepMs / 1000
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: at }], timestamp })
      }
    },
    // A finger that rests before it lifts has no speed, so only the distance counts.
    rest: () => {
      timestamp += 0.15
    },
    async lift() {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [], timestamp })
      await cdp.detach()
    },
  }
}

const folders = (page: Page) => page.getByRole("dialog", { name: "Folders" })
const top = async (page: Page) => (await folders(page).boundingBox())!.y
// The sheet has arrived once its bottom edge meets the bottom of the screen.
const expectOpen = (page: Page) =>
  expect
    .poll(async () => {
      const box = (await folders(page).boundingBox())!
      return Math.abs(box.y + box.height - page.viewportSize()!.height)
    })
    .toBeLessThan(1)

// The sheet may still be catching up with the last move.
const settled = async (page: Page) => {
  let at = 0
  await expect.poll(async () => at - (at = await top(page))).toBe(0)
  return at
}

const tabBarPoint = async (page: Page) => {
  const box = (await page.getByRole("navigation", { name: "Sections" }).boundingBox())!
  return { x: box.x + 60, y: box.y + box.height / 2 }
}
const tabBar = async (page: Page) => {
  const { x, y } = await tabBarPoint(page)
  return finger(page, x, y)
}

test.beforeEach(async ({ page }) => {
  await page.goto(APP)
  await expect(page.getByRole("region", { name: "Messages" }).getByRole("listitem").first()).toBeVisible()
})

test("a sheet whose finger rests as it appears waits for the finger", async ({ page }) => {
  const { y } = await tabBarPoint(page)
  const touch = await tabBar(page)
  await touch.move(-30, { steps: 1 })
  await expect(folders(page)).toBeAttached()
  // Longer than the sheet's own slide in, 300 ms.
  await page.waitForTimeout(400)
  expect(await top(page)).toBeGreaterThan(y - 30)
  await touch.move(-90)
  const caughtUp = await settled(page)
  await touch.move(-90)
  await expect.poll(async () => Math.abs(caughtUp - 90 - (await top(page)))).toBeLessThan(2)
  await touch.lift()
  await expectOpen(page)
})

test("a sheet still shows when what the finger pulled leaves the page", async ({ page }) => {
  await page.addStyleTag({ content: "astro-dev-toolbar { display: none }" })
  const sections = page.getByRole("navigation", { name: "Sections" })
  await sections.getByRole("button", { name: "Calendar" }).tap()
  await expect(page).toHaveURL(/section=calendar/)
  await sections.getByRole("button", { name: "Mail" }).tap()
  await expect(page).not.toHaveURL(/section=calendar/)
  const touch = await tabBar(page)
  await touch.move(-30, { steps: 1 })
  await expect(folders(page)).toBeAttached()
  await page.evaluate(() => history.back())
  await expect(page).toHaveURL(/section=calendar/)
  await touch.lift()
  await expectOpen(page)
})

test("a swipe up on the tab bar brings the sheet up under the finger", async ({ page }) => {
  const touch = await tabBar(page)
  await touch.move(-120)
  const before = await settled(page)
  await touch.move(-60)
  await expect.poll(async () => Math.abs(before - 60 - (await top(page)))).toBeLessThan(2)
  // Past half the sheet's height it stays open, however slow the finger is.
  await touch.move(-60)
  touch.rest()
  await touch.lift()
  await expectOpen(page)
})

// A quick thumb sends few touch moves, far apart.
test("a flick in two moves on any button in the tab bar opens the sheet", async ({ page }) => {
  await page.addStyleTag({ content: "astro-dev-toolbar { display: none }" })
  const items = page.getByRole("navigation", { name: "Sections" }).locator("a, button")
  await expect(items).toHaveCount(4)
  for (const item of await items.all()) {
    const box = (await item.boundingBox())!
    const touch = await finger(page, box.x + box.width / 2, box.y + box.height / 2)
    await touch.move(-120, { steps: 2, stepMs: 8 })
    await touch.lift()
    await expectOpen(page)
    await page.keyboard.press("Escape")
    await expect(folders(page)).toHaveCount(0)
  }
})

for (const [where, point] of [
  ["the list", async () => ({ x: 200, y: 200, id: 3 })],
  // A lower identifier than the first finger's: the numbers say nothing about the order.
  ["the bar", async (page: Page) => {
    const box = (await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Calendar" }).boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 }
  }],
] as const)
  test(`a second finger on ${where} leaves the pull to the first`, async ({ page }) => {
    await page.addStyleTag({ content: "astro-dev-toolbar { display: none }" })
    const { x, y } = await tabBarPoint(page)
    const second = await point(page)
    const first = (dy: number) => ({ x, y: y - dy, id: 2 })
    const cdp = await page.context().newCDPSession(page)
    const send = (type: "touchStart" | "touchMove" | "touchEnd", ...touchPoints: { x: number; y: number; id: number }[]) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints })
    await send("touchStart", first(0))
    await send("touchStart", first(0), second)
    for (const dy of [30, 60, 90]) await send("touchMove", first(dy), second)
    // The points of a touchEnd are the fingers that lift.
    await send("touchEnd", second)
    for (const dy of [100, 110, 120]) await send("touchMove", first(dy))
    const before = await settled(page)
    await send("touchMove", first(200))
    await expect.poll(async () => Math.abs(before - 80 - (await top(page)))).toBeLessThan(2)
    await send("touchEnd", first(200))
    await expectOpen(page)
  })

test("a second finger that moves on the bar after a flick doesn't undo it", async ({ page }) => {
  await page.addStyleTag({ content: "astro-dev-toolbar { display: none }" })
  const { x, y } = await tabBarPoint(page)
  const box = (await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Calendar" }).boundingBox())!
  const cdp = await page.context().newCDPSession(page)
  // The first finger keeps the lower identifier: Chromium sorts the touches by it.
  let timestamp = Date.now() / 1000
  const send = (type: "touchStart" | "touchMove" | "touchEnd", ...touchPoints: { x: number; y: number; id: number }[]) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints, timestamp: (timestamp += 0.008) })
  const first = (dy: number) => ({ x, y: y - dy, id: 1 })
  const second = (dx: number) => ({ x: box.x + box.width / 2 + dx, y: box.y + box.height / 2, id: 2 })
  await send("touchStart", first(0))
  await send("touchStart", first(0), second(0))
  for (const dy of [60, 120]) await send("touchMove", first(dy), second(0))
  for (const dx of [5, 10, 15]) await send("touchMove", first(120), second(dx))
  await send("touchEnd", first(120))
  await expectOpen(page)
})

test("a tab opens the sheet with the keyboard, and a mouse click focuses it", async ({ page }) => {
  await page.addStyleTag({ content: "astro-dev-toolbar { display: none }" })
  const opener = page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Folders" })
  await expect(opener).toHaveAttribute("aria-haspopup", "dialog")
  await opener.press("Enter")
  await expectOpen(page)
  await page.keyboard.press("Escape")
  await expect(folders(page)).toHaveCount(0)
  await expect(opener).toBeFocused()

  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await opener.hover()
  await page.mouse.down()
  await expect(opener).toBeFocused()
  await page.mouse.up()
  await expectOpen(page)
})

test("a short pull that stops falls back, and every button in the bar still takes a tap", async ({ page }) => {
  const touch = await tabBar(page)
  await touch.move(-90)
  await expect(folders(page)).toBeVisible()
  touch.rest()
  await touch.lift()
  await expect(folders(page)).toHaveCount(0)
  // Astro's own toolbar lies over the bar in dev.
  await page.addStyleTag({ content: "astro-dev-toolbar { display: none }" })
  const bar = page.getByRole("navigation", { name: "Sections" })
  await bar.getByRole("button", { name: "Calendar" }).tap()
  await expect(page).toHaveURL(/section=calendar/)
  await bar.getByRole("button", { name: "Mail" }).tap()
  await expect(page).not.toHaveURL(/section=calendar/)
  await bar.getByRole("button", { name: "New message" }).tap()
  await expect(page.getByRole("heading", { name: "New message" })).toBeVisible()
})

test("a swipe down on the title row closes the sheet", async ({ page }) => {
  await page.getByRole("button", { name: /^Folders, / }).tap()
  await expectOpen(page)
  const box = (await page.getByRole("heading", { name: "Folders" }).boundingBox())!
  const touch = await finger(page, box.x + box.width / 2, box.y + box.height / 2)
  await touch.move(200)
  await touch.lift()
  await expect(folders(page)).toHaveCount(0)
})

test("Close, Escape and a tap on the page behind close the sheet, and the focus goes back", async ({ page }) => {
  const opener = page.getByRole("button", { name: /^Folders, / })
  for (const close of [
    () => page.getByRole("button", { name: "Close", exact: true }).tap(),
    () => page.keyboard.press("Escape"),
    () => page.touchscreen.tap(200, 200),
  ]) {
    await opener.press("Enter")
    await expectOpen(page)
    await close()
    await expect(folders(page)).toHaveCount(0)
    await expect(opener).toBeFocused()
  }
})

test("a second tap while the sheet slides out reaches nothing", async ({ page }) => {
  await page.addStyleTag({ content: "[role=dialog] { transition-duration: 1.5s !important }" })
  await page.getByRole("button", { name: /^Folders, / }).tap()
  await expectOpen(page)
  const { x, y, width, height } = (await folders(page).getByRole("button", { name: "Close" }).boundingBox())!
  const tap = () => page.touchscreen.tap(x + width / 2, y + height / 2)
  await tap()
  await tap()
  await expect(folders(page)).toHaveCount(0)
  await expect(page).not.toHaveURL(/message=/)
  // The same tap opens the message that lies there once the sheet is gone.
  await tap()
  await expect(page).toHaveURL(/message=/)
})

test("Android's Back closes the sheet and stays on the page", async ({ page }) => {
  // Android's Back reaches the page as a close request, and so does Escape on a desktop. The
  // sheet's own Escape key handler must not see the key, so only the request can close it.
  await page.evaluate(() => window.addEventListener("keydown", (event) => event.stopImmediatePropagation(), true))
  await page.getByRole("button", { name: /^Folders, / }).tap()
  await expect(folders(page)).toBeVisible()
  const url = page.url()
  await page.keyboard.press("Escape")
  await expect(folders(page)).toHaveCount(0)
  expect(page.url()).toBe(url)
})

test("a long list scrolls under the title row, and a field stays above the keyboard", async ({ page }) => {
  await page.goto("/samples/schedule/")
  await page.getByRole("button", { name: /^Time zone/ }).tap()
  const sheet = page.getByRole("dialog", { name: "Time zone" })
  await expect(sheet).toBeFocused()
  const last = sheet.getByRole("button").last()
  await last.scrollIntoViewIfNeeded()
  await expect(last).toBeInViewport({ ratio: 1 })
  await expect(sheet.getByRole("heading")).toBeInViewport({ ratio: 1 })

  const field = sheet.getByRole("searchbox")
  await field.tap()
  // The browser under test has no on-screen keyboard, so this shrinks what one would leave visible.
  const visible = await page.evaluate(() => {
    const height = window.innerHeight - 300
    Object.defineProperty(window.visualViewport!, "height", { value: height })
    window.visualViewport!.dispatchEvent(new Event("resize"))
    return height
  })
  await expect.poll(async () => { const box = (await sheet.boundingBox())!; return box.y + box.height }).toBeLessThanOrEqual(visible)
  await expect(field).toBeInViewport({ ratio: 1 })
})
