import { expect, test, type Page } from "@playwright/test"

const APP = "/demos/email-calendar/app/"

type Point = { x: number; y: number; id?: number }

// Real touch input through the Chrome DevTools Protocol, so the browser makes the same
// touch and pointer events a finger does.
async function touchscreen(page: Page) {
  const cdp = await page.context().newCDPSession(page)
  return (type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel", ...touchPoints: Point[]) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints })
}

async function touch(page: Page, points: Point[], holdMs = 0, holdEndMs = 0) {
  const send = await touchscreen(page)
  await send("touchStart", points[0])
  if (holdMs) await page.waitForTimeout(holdMs)
  for (const point of points.slice(1)) await send("touchMove", point)
  if (holdEndMs) await page.waitForTimeout(holdEndMs)
  await send("touchEnd")
}

const swipe = (page: Page, from: Point, dx: number) =>
  touch(page, Array.from({ length: 11 }, (_, i) => ({ x: from.x + (dx * i) / 10, y: from.y })))

test.skip(({ isMobile }) => !isMobile, "phone only")

test.beforeEach(async ({ page }) => {
  await page.goto(APP)
})

const rows = (page: Page) =>
  page.getByRole("region", { name: "Messages" }).getByRole("listitem").filter({ has: page.getByRole("button") })

// What a swipe uncovers. The toolbar has an Archive button too while messages are selected.
const archive = (page: Page) =>
  page.getByRole("region", { name: "Messages" }).getByRole("listitem").getByRole("button", { name: "Archive", exact: true })

test("a swipe left on a row reveals its Archive action, until a selection starts", async ({ page }) => {
  const box = (await rows(page).first().boundingBox())!
  const next = (await rows(page).nth(1).boundingBox())!
  await swipe(page, { x: box.x + box.width * 0.8, y: box.y + box.height / 2 }, -160)
  await expect(archive(page)).toBeVisible()

  await touch(page, [{ x: next.x + next.width / 2, y: next.y + next.height / 2 }], 800)
  await expect(page.getByText("1 selected")).toBeVisible()
  await expect(archive(page)).toBeHidden()
  await page.getByRole("button", { name: "Done" }).tap()
  await expect(page.getByText("1 selected")).toBeHidden()
  await expect(archive(page)).toBeHidden()
})

test("a tap on a row that a swipe opened closes it, and opens no message", async ({ page }) => {
  const row = rows(page).first()
  const box = (await row.boundingBox())!
  const y = box.y + box.height / 2
  await swipe(page, { x: box.x + box.width * 0.8, y }, -160)
  await expect(archive(page)).toBeVisible()
  await touch(page, [{ x: box.x + box.width * 0.3, y }])
  await expect(archive(page)).toBeHidden()
  // The click comes after the touch, so let it land first.
  await page.waitForTimeout(300)
  await expect(page.getByRole("article")).toBeHidden()

  await touch(page, [{ x: box.x + box.width * 0.3, y }])
  await expect(page.getByRole("article")).toBeVisible()
})

test("a drag on a row that gets interrupted leaves the row closed", async ({ page }) => {
  const box = (await rows(page).first().boundingBox())!
  const at = (dx: number) => ({ x: box.x + box.width * 0.8 + dx, y: box.y + box.height / 2 })
  const send = await touchscreen(page)
  const drag = async () => {
    await send("touchStart", at(0))
    for (let dx = -10; dx >= -70; dx -= 10) await send("touchMove", at(dx))
    await expect(archive(page)).toBeVisible()
  }

  await drag()
  await send("touchCancel")
  await expect(archive(page)).toBeHidden()

  // The action goes away and comes back under the finger.
  await drag()
  await page.getByRole("button", { name: "Select" }).press("Enter")
  await expect(archive(page)).toBeHidden()
  await page.getByRole("button", { name: "Done" }).press("Enter")
  await expect(page.getByRole("button", { name: "Select" })).toBeVisible()
  await send("touchMove", at(-80))
  await send("touchEnd")
  await expect(archive(page)).toBeHidden()

  await drag()
  await send("touchEnd")
  await expect(archive(page)).toBeVisible()
})

test("a long press on a row starts selection", async ({ page }) => {
  const row = rows(page).first()
  const box = (await row.boundingBox())!
  await touch(page, [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }], 800)
  await expect(page.getByText("1 selected")).toBeVisible()
  await expect(row.getByRole("button", { pressed: true })).toBeVisible()
})

test("a long press selects one row, although the rows move under the finger", async ({ page }) => {
  // Such as an app that puts a "Select all" row above the list.
  await page.addStyleTag({ content: `ul:has([aria-pressed="true"]) { transform: translateY(80px) }` })
  const box = (await rows(page).nth(1).boundingBox())!
  await touch(page, [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }], 800)
  // The click that ends the press comes after it, so let it land first.
  await page.waitForTimeout(300)
  await expect(page.getByText("1 selected")).toBeVisible()
  await rows(page).nth(2).getByRole("button").first().tap()
  await expect(page.getByText("2 selected")).toBeVisible()
})

test("a long press lets the finger drift", async ({ page }) => {
  const box = (await rows(page).first().boundingBox())!
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await touch(page, [at, { x: at.x + 6, y: at.y + 2 }, { x: at.x + 13, y: at.y + 4 }], 0, 800)
  await expect(page.getByText("1 selected")).toBeVisible()
})

test("a long press lets a hand shake", async ({ page }) => {
  const box = (await rows(page).first().boundingBox())!
  const at = (dx: number) => ({ x: box.x + box.width / 2 + dx, y: box.y + box.height / 2 })
  const send = await touchscreen(page)
  await send("touchStart", at(0))
  for (let i = 1; i <= 8; i++) {
    await page.waitForTimeout(150)
    await send("touchMove", at(i % 2 ? 14 : 0))
  }
  await send("touchEnd")
  await expect(page.getByText("1 selected")).toBeVisible()
})

test("a finger put down while the mouse still holds its long press keeps the row selected", async ({ page }) => {
  const box = (await rows(page).first().boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await expect(page.getByText("1 selected")).toBeVisible()
  const send = await touchscreen(page)
  await send("touchStart", { x: 5, y: 5 })
  await page.mouse.up()
  // The click that ends the press comes after it, so let it land first.
  await page.waitForTimeout(300)
  await expect(page.getByText("1 selected")).toBeVisible()
  await send("touchEnd")
})

const middle = async (page: Page, row: number) => {
  const { x, y, width, height } = (await rows(page).nth(row).boundingBox())!
  return { x: x + width / 2, y: y + height / 2 }
}

test("a mouse click counts while a finger holds its long press, and lifting the finger does nothing", async ({ page }) => {
  const send = await touchscreen(page)
  await send("touchStart", await middle(page, 0))
  await expect(page.getByText("1 selected")).toBeVisible()
  await rows(page).nth(1).getByRole("button").first().click()
  await expect(page.getByText("2 selected")).toBeVisible()
  await send("touchEnd")
  // The click that ends the press comes after it, so let it land first.
  await page.waitForTimeout(300)
  await expect(page.getByText("2 selected")).toBeVisible()
})

test("a finger's tap counts while the mouse holds its long press, and after", async ({ page }) => {
  const from = await middle(page, 0)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await expect(page.getByText("1 selected")).toBeVisible()
  await touch(page, [await middle(page, 1)])
  await expect(page.getByText("2 selected")).toBeVisible()
  // The browser gives the mouse no click after that tap. The next finger is down by then.
  const send = await touchscreen(page)
  await send("touchStart", await middle(page, 2))
  await page.mouse.up()
  await send("touchEnd")
  await expect(page.getByText("3 selected")).toBeVisible()
})

test("a key press counts after a long press with a second finger down", async ({ page }) => {
  const [first, second] = [{ ...(await middle(page, 0)), id: 0 }, { ...(await middle(page, 3)), id: 1 }]
  const send = await touchscreen(page)
  await send("touchStart", first)
  await expect(page.getByText("1 selected")).toBeVisible()
  // The browser gives neither finger a click.
  await send("touchStart", first, second)
  await send("touchEnd")
  await rows(page).nth(1).getByRole("button").first().press("Enter")
  await expect(page.getByText("2 selected")).toBeVisible()
})

test("the click that ends a long press is swallowed when it has the mouse's pointer id", async ({ page }) => {
  // Safari on an iPhone can give a finger's click that id. Chromium never does.
  await page.evaluate(() =>
    window.addEventListener("click", (event) => Object.defineProperty(event, "pointerId", { value: 1 }), true)
  )
  await touch(page, [await middle(page, 0)], 800)
  // The click that ends the press comes after it, so let it land first.
  await page.waitForTimeout(300)
  await expect(page.getByText("1 selected")).toBeVisible()
})

test("a second finger starts no long press", async ({ page }) => {
  const send = await touchscreen(page)
  const outside = { x: 5, y: 5, id: 0 }
  await send("touchStart", outside)
  await send("touchStart", outside, { ...(await middle(page, 0)), id: 1 })
  await page.waitForTimeout(800)
  await expect(page.getByText("1 selected")).toBeHidden()
  await send("touchEnd")
})

test("the left mouse button ends its press while the right one is still down", async ({ page }) => {
  // The message opens next to the list, so the row stays.
  await page.setViewportSize({ width: 1280, height: 800 })
  const at = await middle(page, 0)
  await page.mouse.move(at.x, at.y)
  const press = async (holdMs: number) => {
    await page.mouse.down()
    await page.waitForTimeout(holdMs)
    await page.mouse.down({ button: "right" })
    await page.mouse.up()
    await page.waitForTimeout(800)
    await page.mouse.up({ button: "right" })
  }
  await press(100)
  // A short press opens the message.
  await expect(page.getByRole("article")).toBeVisible()
  await expect(page.getByText("1 selected")).toBeHidden()
  await press(800)
  await expect(page.getByText("1 selected")).toBeVisible()
})

test("the mouse that moves over a row leaves a finger's long press alone", async ({ page }) => {
  const box = (await rows(page).first().boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + box.width / 2, y)
  const send = await touchscreen(page)
  await send("touchStart", { x: box.x + 40, y })
  await page.mouse.move(box.x + box.width / 2 + 20, y)
  await expect(page.getByText("1 selected")).toBeVisible()
  await send("touchEnd")
  // The click that ends the press comes after it, so let it land first.
  await page.waitForTimeout(300)
  await expect(page.getByText("1 selected")).toBeVisible()
})

test("a swipe that starts slowly selects nothing", async ({ page }) => {
  const box = (await rows(page).first().boundingBox())!
  const send = await touchscreen(page)
  const from = { x: box.x + box.width * 0.8, y: box.y + box.height / 2 }
  await send("touchStart", from)
  // About 1.2 seconds: past 10px well within half a second, and then still under 36px.
  for (let i = 1; i <= 20; i++) {
    await page.waitForTimeout(60)
    await send("touchMove", { x: from.x - 160 * (i / 20) ** 1.7, y: from.y })
  }
  await send("touchEnd")
  await expect(archive(page)).toBeVisible()
  await expect(page.getByText("1 selected")).toBeHidden()
})

for (const where of ["on an open message", "below a short one"] as const) {
  test(`the first tap right after a quick swipe ${where} counts`, async ({ page }) => {
    await rows(page).first().getByRole("button").click()
    const message = (await page.getByRole("article").boundingBox())!
    const y = where === "below a short one" ? message.y + message.height + 40 : message.y + 200
    const calendar = (await page.getByRole("navigation", { name: "Sections" }).getByText("Calendar").boundingBox())!
    expect(y).toBeLessThan(calendar.y - 20)

    await swipe(page, { x: 350, y }, -200)
    await touch(page, [{ x: calendar.x + 10, y: calendar.y + 5 }])
    await expect(page).toHaveURL(/section=calendar/)
  })
}

// The next swipe opens nothing: a browser throws here once a page changes its address too often.
const refuseOnce = (page: Page) =>
  page.evaluate(() => {
    history.replaceState = () => {
      Reflect.deleteProperty(history, "replaceState")
      throw new DOMException("Too many calls", "SecurityError")
    }
  })

test("a message whose swipe opens nothing comes back, and swipes again", async ({ page }) => {
  await rows(page).first().getByRole("button").click()
  const article = page.getByRole("article")
  const { x, y } = (await article.boundingBox())!
  const left = async () => (await article.boundingBox())?.x
  const next = () => swipe(page, { x: 350, y: y + 200 }, -200)
  const opened = page.url()

  await refuseOnce(page)
  await next()
  await expect.poll(left).toBeLessThan(x - 300)
  await expect.poll(left).toBe(x)
  expect(page.url()).toBe(opened)

  await next()
  await expect(page).not.toHaveURL(opened)
})

test("a swipe let go just before the last message comes back still opens the next one", async ({ page }) => {
  await rows(page).first().getByRole("button").click()
  const y = (await page.getByRole("article").boundingBox())!.y + 200
  const send = await touchscreen(page)
  const drag = async () => {
    await send("touchStart", { x: 380, y })
    for (let x = 320; x >= 80; x -= 60) await send("touchMove", { x, y })
  }
  const opened = page.url()

  await refuseOnce(page)
  await drag()
  await send("touchEnd")
  const letGo = Date.now()
  // This one starts while the message still slides out, 200 ms, and ends in the last
  // 200 ms before it would come back, a second later.
  await drag()
  await page.waitForTimeout(letGo + 1100 - Date.now())
  await send("touchEnd")
  await expect(page).not.toHaveURL(opened)
})

test("a pinch on an open message zooms and stays on it", async ({ page }) => {
  await rows(page).first().getByRole("button").click()
  const article = page.getByRole("article")
  const first = await article.getAttribute("aria-label")
  const send = await touchscreen(page)
  const fingers = (apart: number) => [{ x: 195 - apart, y: 420, id: 0 }, { x: 195 + apart, y: 420, id: 1 }]
  await send("touchStart", fingers(30)[0])
  await send("touchStart", ...fingers(30))
  for (let apart = 40; apart <= 140; apart += 10) await send("touchMove", ...fingers(apart))
  await send("touchEnd")
  await expect.poll(() => page.evaluate(() => window.visualViewport!.scale)).toBeGreaterThan(1.5)
  await swipe(page, { x: 280, y: 420 }, -200)
  await expect(article).toHaveAttribute("aria-label", first!)
})

test("an open message shows alone and follows a slow finger to the next one, and Back leaves for the list", async ({ page }) => {
  await rows(page).first().getByRole("button").click()
  const list = page.getByRole("region", { name: "Messages" })
  await expect(list).toBeHidden()
  const article = page.getByRole("article")
  await expect(article).toBeVisible()
  const first = await article.getAttribute("aria-label")

  const box = (await article.boundingBox())!
  const from = { x: box.x + box.width * 0.9, y: box.y + 200 }
  const slowly = (dx: number) =>
    touch(page, Array.from({ length: 11 }, (_, i) => ({ x: from.x + (dx * i) / 10, y: from.y })), 0, 200)
  // Let go too early, and it goes back.
  await slowly(-100)
  await expect.poll(async () => (await article.boundingBox())!.x).toBe(box.x)
  await expect(article).toHaveAttribute("aria-label", first!)
  await slowly(-250)
  await expect(article).not.toHaveAttribute("aria-label", first!)
  const next = await article.getAttribute("aria-label")

  await page.goBack()
  await expect(list).toBeVisible()
  await expect(rows(page).first()).toContainText(first!)
  await expect(rows(page).nth(1)).toContainText(next!)
})
