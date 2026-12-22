import { expect, test } from "@playwright/test"

const APP = "/demos/email-calendar/app/"

// On a wide screen the message list is a pane: it resizes and collapses, and both hold
// after a reload.
test.describe("desktop", () => {
  test.skip(({ isMobile }) => isMobile, "desktop width only")

  test("the list resizes with the arrow keys and keeps its width after a reload", async ({ page }) => {
    await page.goto(APP)
    const list = page.getByRole("region", { name: "Messages" })
    const before = (await list.boundingBox())!.width
    await page.getByRole("separator", { name: "Resize Messages" }).focus()
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight")
    await expect.poll(async () => (await list.boundingBox())!.width).toBe(before + 48)

    await page.reload()
    await expect.poll(async () => (await list.boundingBox())!.width).toBe(before + 48)
  })

  test("the list collapses to a strip and stays collapsed after a reload", async ({ page }) => {
    await page.goto(APP)
    await page.getByRole("button", { name: "Collapse Messages" }).click()
    const expand = page.getByRole("button", { name: "Expand Messages" })
    await expect(expand).toBeVisible()
    await expect(page.getByRole("separator", { name: "Resize Messages" })).toHaveCount(0)

    await page.reload()
    await expect(expand).toBeVisible()
    await expand.click()
    await expect(page.getByRole("separator", { name: "Resize Messages" })).toBeVisible()
  })
})
