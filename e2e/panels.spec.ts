import { expect, test, type Page } from "@playwright/test"

const APP = "/demos/email-calendar/app/"

const resizing = (page: Page) => page.evaluate(() => "resizing" in document.documentElement.dataset)

test.describe("desktop", () => {
  test.skip(({ isMobile }) => isMobile, "desktop width only")

  test("closing a panel during a drag ends the drag", async ({ page }) => {
    await page.goto(APP)
    await page.getByRole("button", { name: "Notifications" }).click()
    const box = (await page.getByRole("separator", { name: "Resize Notifications" }).boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + 200)
    await page.mouse.down()
    await expect.poll(() => resizing(page)).toBe(true)
    await page.getByRole("button", { name: "Close", exact: true }).evaluate((button: HTMLElement) => button.click())
    await expect.poll(() => resizing(page)).toBe(false)
    await page.mouse.up()
  })

  test("a second pointer does not move a pane that is being dragged", async ({ page }) => {
    await page.goto(APP)
    const list = page.getByRole("region", { name: "Messages" })
    const handle = page.getByRole("separator", { name: "Resize Messages" })
    const box = (await handle.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + 200)
    await page.mouse.down()
    const width = (await list.boundingBox())!.width
    await handle.evaluate((el, x) => el.dispatchEvent(new PointerEvent("pointermove", { pointerId: 99, clientX: x + 80 })), box.x)
    expect((await list.boundingBox())!.width).toBe(width)
    await page.mouse.up()
    expect(await resizing(page)).toBe(false)
  })
})

test.describe("phone", () => {
  test.skip(({ isMobile }) => !isMobile, "phone only")

  test("a sheet takes the focus, keeps Tab inside, and gives the focus back on Escape", async ({ page }) => {
    await page.goto(APP)
    const opener = page.getByRole("button", { name: /^Folders, / })
    await opener.click()
    const sheet = page.getByRole("dialog", { name: "Folders" })
    await expect(sheet).toBeFocused()
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab")
      expect(await sheet.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    }
    await page.keyboard.press("Escape")
    await expect(sheet).toHaveCount(0)
    await expect(opener).toBeFocused()
  })
})
