import { expect, type Page, test } from "@playwright/test"

// A copy or share button confirms in its own label, and nothing on the page moves or
// changes size when it does, on a phone, on a wide screen and with larger text.

const CASES = [
  { name: "the copy value sample", url: "/samples/copy-value/", button: "Copy API token", idle: "Copy", done: "Copied" },
  { name: "the link field's Copy", url: "/demos/holiday-search/app/?section=group", button: "Copy", idle: "Copy", done: "Copied" },
  { name: "the app's Share", url: "/demos/holiday-search/app/", button: "Share", idle: "Share", done: "Link copied" },
]

const boxes = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("body *:not(svg, svg *)")].map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect()
      return `${element.tagName} ${[x, y, width, height].map((n) => n.toFixed(1)).join(" ")}`
    })
  )

test.beforeEach(async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.resolve() } })
  })
})

for (const { name, url, button, idle, done } of CASES) {
  for (const text of ["normal", "large"]) {
    test(`${name} moves nothing when it confirms, with ${text} text`, async ({ page }) => {
      await page.goto(url)
      const target = page.getByRole("button", { name: button, exact: true }).first()
      await expect(target).toBeVisible()
      if (text === "large") await page.addStyleTag({ content: "body * { font-size: 22px !important }" })
      await page.evaluate(() => document.fonts.ready)
      await page.addStyleTag({ content: "* { transition: none !important; animation: none !important }" })
      // Hold on to the element: its accessible name changes with the label.
      const handle = (await target.elementHandle())!
      const label = (shown: string) =>
        expect.poll(() => handle.evaluate((element) => (element as HTMLElement).innerText.trim())).toBe(shown)

      await label(idle)
      const before = await boxes(page)
      // Clicked from script, so no hover adds a tooltip to the page.
      await handle.evaluate((element) => (element as HTMLElement).click())
      await label(done)
      expect(await boxes(page)).toEqual(before)
      await label(idle)
      expect(await boxes(page)).toEqual(before)
    })
  }
}
