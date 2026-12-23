import { expect, test, type Page } from "@playwright/test"

const APP = "/demos/email-calendar/app/"

test.skip(({ isMobile }) => !isMobile, "phone only")

// Real touch input through the Chrome DevTools Protocol: Base UI follows touch events only.
async function finger(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page)
  let at = y
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] })
  return {
    async move(dy: number, { steps = 6, stepMs = 16 } = {}) {
      const from = at
      for (let i = 1; i <= steps; i++) {
        at = from + (dy * i) / steps
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: at }] })
        await page.waitForTimeout(stepMs)
      }
    },
    // A finger that rests before it lifts has no speed, so only the distance counts.
    rest: () => page.waitForTimeout(150),
    async lift() {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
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

const tabBar = async (page: Page) => {
  const box = (await page.getByRole("navigation", { name: "Sections" }).boundingBox())!
  return finger(page, box.x + 60, box.y + box.height / 2)
}

test.beforeEach(async ({ page }) => {
  await page.goto(APP)
  await expect(page.getByRole("region", { name: "Messages" }).getByRole("listitem").first()).toBeVisible()
})

test("a swipe up on the tab bar brings the sheet up under the finger", async ({ page }) => {
  const touch = await tabBar(page)
  await touch.move(-120)
  const before = await top(page)
  await touch.move(-60)
  expect(Math.abs(before - 60 - (await top(page)))).toBeLessThan(2)
  // Past half the sheet's height it stays open, however slow the finger is.
  await touch.move(-60)
  await touch.rest()
  await touch.lift()
  await expectOpen(page)
})

// A quick thumb sends few touch moves, far apart.
for (const steps of [2, 4, 10])
  test(`a flick on a button in the tab bar opens the sheet, in ${steps} moves`, async ({ page }) => {
    const touch = await tabBar(page)
    await touch.move(-120, { steps, stepMs: 8 })
    await touch.lift()
    await expectOpen(page)
  })

test("a short pull that stops falls back, and every button in the bar still takes a tap", async ({ page }) => {
  const touch = await tabBar(page)
  await touch.move(-90)
  await expect(folders(page)).toBeVisible()
  await touch.rest()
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

test("Android's Back closes the sheet and stays on the page", async ({ page }) => {
  // Android's Back reaches the page as a close request, which this stands in for.
  await page.addInitScript(`window.CloseWatcher = class extends CloseWatcher {
    constructor() { super(); window.back = () => this.requestClose() }
  }`)
  await page.reload()
  await page.getByRole("button", { name: /^Folders, / }).tap()
  await expect(folders(page)).toBeVisible()
  const url = page.url()
  await page.evaluate("back()")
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
