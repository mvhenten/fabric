import { expect, test } from "@playwright/test"

const APP = "/demos/email-calendar/app/"

// A finger lands beside the thin edge, and the list still follows it. The edge starts
// where the list ends, so it never covers the list's scroll bar.
test.describe("a tablet held sideways", () => {
  test.use({ viewport: { width: 1180, height: 820 }, isMobile: true, hasTouch: true })

  test("a finger resizes the session list, and the width holds after a reload", async ({ page }) => {
    await page.goto("/demos/agent-super-harness/app/?session=s-7f3a")
    const list = page.getByRole("region", { name: "Sessions" })
    const before = (await list.boundingBox())!
    const edge = (await page.getByRole("separator", { name: "Resize Sessions" }).boundingBox())!
    expect(edge.x).toBe(before.x + before.width)

    const cdp = await page.context().newCDPSession(page)
    const x = edge.x + edge.width + 16
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: 400 }] })
    for (let i = 1; i <= 6; i++)
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + i * 10, y: 400 }] })
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await expect.poll(async () => (await list.boundingBox())!.width).toBe(before.width + 60)

    await page.reload()
    await expect.poll(async () => (await list.boundingBox())!.width).toBe(before.width + 60)
  })
})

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

  test("a saved list width wider than half the screen leaves the reading pane its half", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("fabric-mail-list-width", "4000"))
    await page.goto(APP)
    const list = page.getByRole("region", { name: "Messages" })
    const [width, room] = await list.evaluate((el) => [el.getBoundingClientRect().width, el.parentElement!.clientWidth])
    expect(width).toBeLessThanOrEqual(room / 2 + 1)
    await expect(page.getByText("Select a message")).toBeVisible()
  })

  test("a mouse drag on an open message selects text and never moves to another message", async ({ page }) => {
    await page.goto(APP)
    await page.getByRole("region", { name: "Messages" }).getByRole("listitem").getByRole("button").first().click()
    const article = page.getByRole("article")
    const first = await article.getAttribute("aria-label")
    const url = page.url()
    const box = (await article.boundingBox())!
    for (const dx of [-300, 300]) {
      await page.mouse.move(box.x + box.width / 2, box.y + 200)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width / 2 + dx, box.y + 200, { steps: 10 })
      await page.mouse.up()
      // Checked after each drag: the two opposite drags could otherwise step away and back.
      expect(page.url()).toBe(url)
    }
    await expect(article).toHaveAttribute("aria-label", first!)
  })

  test("the Select button starts selection mode from the keyboard", async ({ page }) => {
    await page.goto(APP)
    await page.getByRole("button", { name: "Select", exact: true }).focus()
    await page.keyboard.press("Enter")
    // The Select button is gone, so focus moves to the bar that replaced it, not the page.
    await expect(page.getByRole("toolbar", { name: "Selected messages" })).toBeFocused()
    const row = page.getByRole("region", { name: "Messages" }).getByRole("listitem").getByRole("button").first()
    for (let i = 0; i < 10 && !(await row.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press("Tab")
    }
    await expect(row).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(page.getByText("1 selected")).toBeVisible()
    await expect(row).toHaveAttribute("aria-pressed", "true")
    await page.getByRole("button", { name: "Done" }).click()
    await expect(page.getByText("1 selected")).toBeHidden()
  })
})
