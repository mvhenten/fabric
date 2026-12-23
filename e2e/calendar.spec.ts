import { expect, type Page, test } from "@playwright/test"

test.skip(({ isMobile }) => isMobile, "pointer and keys")

test.beforeEach(async ({ page }) => {
  await page.goto("/components/calendar/")
})

test("the arrow keys show a slot, stretch it, and Escape lets it go", async ({ page }) => {
  const slot = page.locator("[data-slot=event-calendar-slot-draft]")
  await page.getByRole("application", { name: "Time grid" }).focus()
  await page.keyboard.press("ArrowDown")
  await expect(slot).toBeVisible()
  const height = (await slot.boundingBox())!.height
  await page.keyboard.press("Shift+ArrowUp")
  await expect.poll(async () => (await slot.boundingBox())!.height).toBeLessThan(height)
  await page.keyboard.press("Escape")
  await expect(slot).toBeHidden()
})

test("a drag that a slow page answers late still opens nothing", async ({ page }) => {
  const event = page.getByRole("button", { name: /^Planning,/ })
  const box = (await event.boundingBox())!
  // the browser delivers the click after the release has been handled
  await page.evaluate(() =>
    window.addEventListener("pointerup", () => {
      const until = performance.now() + 500
      while (performance.now() < until);
    }),
  )
  const before = await event.getAttribute("aria-label")
  await page.mouse.move(box.x + box.width / 2, box.y + 10)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 74, { steps: 5 })
  await page.mouse.up()
  await expect(event).not.toHaveAttribute("aria-label", before!)
  await expect(page.getByRole("heading", { name: "Planning" })).toBeHidden()
  await event.click()
  await expect(page.getByRole("heading", { name: "Planning" })).toBeVisible()
})

test.describe("on the days the clocks change", () => {
  test.use({ timezoneId: "Europe/Amsterdam", locale: "en-GB" })

  // Opens the week of a day, shows the slot of that day's hour and names it as it is read out.
  const showSlot = async (page: Page, now: string) => {
    await page.clock.setFixedTime(now)
    await page.reload()
    const grid = page.getByRole("application", { name: "Time grid" })
    await grid.focus()
    await page.keyboard.press("ArrowDown")
    return {
      draft: page.locator("[data-slot=event-calendar-slot-draft]"),
      read: page.locator("[data-slot=event-calendar-announcer]"),
    }
  }

  test("the arrows walk the hour October repeats once, and Enter picks it", async ({ page }) => {
    const { draft, read } = await showSlot(page, "2026-10-25T01:10:00+02:00")
    const lines = ["1:00", "1:15", "1:30", "1:45", "2:00", "2:15", "2:30", "2:45", "3:00", "3:15"]
    const top = (await draft.boundingBox())!.y
    for (const line of lines.slice(1)) {
      await page.keyboard.press("ArrowDown")
      await expect(read).toHaveText(new RegExp(`25.*, ${line}\\b`))
      await expect(draft).toBeVisible()
    }
    for (const line of lines.slice(0, -1).reverse()) {
      await page.keyboard.press("ArrowUp")
      await expect(read).toHaveText(new RegExp(`25.*, ${line}\\b`))
      await expect(draft).toBeVisible()
    }
    expect((await draft.boundingBox())!.y).toBe(top)
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(page.getByText("25/10/2026, 02:00:00")).toBeVisible()
    await expect(page.getByText("25/10/2026, 02:30:00")).toBeVisible()
  })

  test("the arrows pass over the hour March skips, both ways", async ({ page }) => {
    const { draft, read } = await showSlot(page, "2026-03-29T03:10:00+02:00")
    await page.keyboard.press("ArrowDown")
    for (const line of ["3:00", "1:45", "1:30"]) {
      await page.keyboard.press("ArrowUp")
      await expect(read).toHaveText(new RegExp(`29.*, ${line}\\b`))
      await expect(draft).toBeVisible()
    }
    for (const line of ["1:45", "3:00", "3:15"]) {
      await page.keyboard.press("ArrowDown")
      await expect(read).toHaveText(new RegExp(`29.*, ${line}\\b`))
      await expect(draft).toBeVisible()
    }
  })

  test("a slot moved sideways onto the hour March skips keeps its length", async ({ page }) => {
    const { draft, read } = await showSlot(page, "2026-03-30T02:10:00+02:00")
    await expect(read).toHaveText(/30.*, 2:00\b/)
    await page.keyboard.press("ArrowLeft")
    await expect(read).toHaveText(/29.*, 3:00.*3:30/)
    await expect(draft).toBeVisible()
  })
})

test("a press on a control drafts nothing, and the next click on a slot does", async ({ page }) => {
  const newEvent = page.getByRole("heading", { name: "New event" })
  const tick = page.getByRole("checkbox", { name: "Notes sent" })
  await tick.scrollIntoViewIfNeeded()
  const box = (await tick.boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y - 50, { steps: 5 })
  await page.mouse.up()
  // the panel would open in the same task as the release
  expect(await newEvent.count()).toBe(0)
  // no wait between the tick and the click: it is a gesture of its own
  await page.mouse.click(x, y)
  await page.mouse.click(x, y - 50)
  await expect(tick).toBeChecked()
  await expect(newEvent).toBeVisible()
})

test("the day bars of the agenda reach both edges", async ({ page }) => {
  await page.getByRole("button", { name: "Select view" }).click()
  await page.getByRole("menuitem", { name: /^Agenda/ }).click()
  const agenda = (await page.locator("[data-slot=event-calendar-agenda-view]").boundingBox())!
  const bar = (await page.locator("[data-slot=event-calendar-agenda-day-header]").first().boundingBox())!
  expect([bar.x, bar.width]).toEqual([agenda.x, agenda.width])
})

test.describe("in the last slot of the day", () => {
  test.use({ timezoneId: "Europe/Amsterdam", locale: "en-GB" })

  const LAST = ["28/10/2026, 23:45:00", "29/10/2026, 00:00:00"]

  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime("2026-10-28T23:10:00+01:00")
    await page.reload()
  })

  // Wednesday's column at a minute of the day, scrolled into view
  const pointAt = async (page: Page, minute: number) => {
    const column = page.locator("[data-slot=event-calendar-day-column][data-today]")
    await column.evaluate((node) => node.scrollIntoView({ block: "end" }))
    const box = (await column.boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + (box.height * minute) / 1440 }
  }

  const expectLast = async (page: Page) => {
    for (const time of LAST) await expect(page.getByText(time)).toBeVisible()
  }

  test("a click keeps its start and ends at midnight", async ({ page }) => {
    const { x, y } = await pointAt(page, 1427)
    await page.mouse.click(x, y)
    await expectLast(page)
  })

  test("a drag there gives the same", async ({ page }) => {
    const { x, y } = await pointAt(page, 1435)
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + 8, { steps: 4 })
    await page.mouse.up()
    await expectLast(page)
  })

  test("the arrows give the same, and past midnight the slot is whole again", async ({ page }) => {
    const read = page.locator("[data-slot=event-calendar-announcer]")
    await page.getByRole("application", { name: "Time grid" }).focus()
    await page.keyboard.press("ArrowDown")
    await expect(read).toHaveText(/28.*, 11:00 PM - 11:30 PM/)
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown")
    await expect(read).toHaveText(/29.*, 12:00 AM - 12:30 AM/)
    await page.keyboard.press("ArrowUp")
    await page.keyboard.press("Enter")
    await expectLast(page)
  })
})
