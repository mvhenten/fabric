import { expect, test } from "@playwright/test"

// The desktop variant is a posture, not a width: a 1024px wide tablet held upright with
// a touch screen gets the phone layout, and the same tablet turned sideways gets the
// desktop layout.
test.describe("a 1024px portrait touch screen", () => {
  test.use({ viewport: { width: 1024, height: 1366 }, isMobile: true, hasTouch: true })

  test("the tokens sample shows the phone layout", async ({ page }) => {
    await page.goto("/samples/tokens/")
    expect(await page.evaluate(() => matchMedia("(orientation: portrait) and (pointer: coarse)").matches)).toBe(true)
    await expect(page.getByText("Phone layout")).toBeVisible()
    await expect(page.getByRole("navigation", { name: "Tab bar" })).toBeVisible()
    await expect(page.getByRole("navigation", { name: "Sidebar" })).toBeHidden()
  })
})

test.describe("a 1366px landscape touch screen", () => {
  test.use({ viewport: { width: 1366, height: 1024 }, isMobile: true, hasTouch: true })

  test("the tokens sample shows the desktop layout", async ({ page }) => {
    await page.goto("/samples/tokens/")
    await expect(page.getByText("Desktop layout")).toBeVisible()
    await expect(page.getByRole("navigation", { name: "Sidebar" })).toBeVisible()
    await expect(page.getByRole("navigation", { name: "Tab bar" })).toBeHidden()
  })
})
