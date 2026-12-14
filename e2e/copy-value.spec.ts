import { expect, test } from "@playwright/test"

// The denied-copy path on the live sample, at phone width: both clipboard
// writes fail, so the button keeps its manual-copy instruction and the full
// value stays visible and selectable. Elements are found by role and
// accessible name, as a person and a screen reader do.
test.skip(({ isMobile }) => !isMobile, "phone width only")
test("a denied copy keeps the manual-copy hint, and the full value stays visible and selectable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException("denied", "NotAllowedError")) },
    })
    document.execCommand = () => false
  })
  await page.goto("/samples/copy-value/")

  await page.getByRole("button", { name: "Copy Webhook signing secret" }).click()

  const hint = page.getByText("Clipboard unavailable")
  await expect(hint).toBeVisible()
  // The instruction stays past the two-second confirmation window.
  await page.waitForTimeout(2500)
  await expect(hint).toBeVisible()

  // The full value is rendered, wrapped inside the phone width, not truncated.
  const value = page.locator("code").filter({ hasText: "whsec_" })
  await expect(value).toHaveText("whsec_4f8a9b2c7d1e6f3a5b9c0d2e8f4a6b1c3d5e7f9a0b2c4d6e8f1a3b5c7d9e2f4a6b")
  const box = await value.boundingBox()
  const viewport = page.viewportSize()
  expect(box).not.toBeNull()
  expect(viewport).not.toBeNull()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width)

  // And it can be selected by hand.
  await value.dblclick()
  const selected = await page.evaluate(() => String(window.getSelection()))
  expect(selected.length).toBeGreaterThan(0)
})
