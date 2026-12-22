import { expect, test } from "@playwright/test"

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
