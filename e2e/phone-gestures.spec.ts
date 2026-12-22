import { expect, test, type Page } from "@playwright/test"

const APP = "/demos/email-calendar/app/"

type Point = { x: number; y: number }

// Real touch input through the Chrome DevTools Protocol, so the browser makes the same
// touch and pointer events a finger does.
async function touch(page: Page, points: Point[], holdMs = 0) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [points[0]] })
  if (holdMs) await page.waitForTimeout(holdMs)
  for (const point of points.slice(1)) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] })
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await cdp.detach()
}

const swipe = (page: Page, from: Point, dx: number) =>
  touch(page, Array.from({ length: 11 }, (_, i) => ({ x: from.x + (dx * i) / 10, y: from.y })))

test.skip(({ isMobile }) => !isMobile, "phone only")

test.beforeEach(async ({ page }) => {
  await page.goto(APP)
})

const rows = (page: Page) =>
  page.getByRole("region", { name: "Messages" }).getByRole("listitem").filter({ has: page.getByRole("button") })

test("a swipe left on a row reveals its Archive action", async ({ page }) => {
  const row = rows(page).first()
  const box = (await row.boundingBox())!
  await swipe(page, { x: box.x + box.width * 0.8, y: box.y + box.height / 2 }, -160)
  await expect(page.getByRole("region", { name: "Messages" }).getByRole("button", { name: "Archive" })).toBeVisible()
})

test("a long press on a row starts selection", async ({ page }) => {
  const row = rows(page).first()
  const box = (await row.boundingBox())!
  await touch(page, [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }], 800)
  await expect(page.getByText("1 selected")).toBeVisible()
  await expect(row.getByRole("button", { pressed: true })).toBeVisible()
})

test("an open message shows alone, a swipe moves to the next one, and an edge swipe goes back", async ({ page }) => {
  await rows(page).first().getByRole("button").click()
  const list = page.getByRole("region", { name: "Messages" })
  await expect(list).toBeHidden()
  const article = page.getByRole("article")
  await expect(article).toBeVisible()
  const first = await article.getAttribute("aria-label")

  const box = (await article.boundingBox())!
  await swipe(page, { x: box.x + box.width * 0.7, y: box.y + 200 }, -200)
  await expect(article).not.toHaveAttribute("aria-label", first!)
  const next = await article.getAttribute("aria-label")

  await swipe(page, { x: 4, y: box.y + 200 }, 200)
  await expect(list).toBeVisible()
  await expect(rows(page).first()).toContainText(first!)
  await expect(rows(page).nth(1)).toContainText(next!)
})
