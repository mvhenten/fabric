import { expect, type Page, test } from "@playwright/test"

// Text in a chat is not trusted and can be of any width and length.

const WIDE = "wide_".repeat(80)
const UNTRUSTED = `<img src="https://untrusted.example/raw.png"> <b>raw</b>

[a script](javascript:alert(1)) and [a path](/settings) and [a page](https://untrusted.example/page)

![a picture](https://untrusted.example/picture.png)

[![a badge](https://untrusted.example/badge.png)](https://untrusted.example/build)

- a list with code

  \`\`\`
  ${WIDE}
  \`\`\`

| ${WIDE} | b |
| --- | --- |
| c | d |`

const sidewaysScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

const send = async (page: Page, text: string) => {
  await page.getByLabel("Message", { exact: true }).fill(text)
  await page.getByRole("button", { name: "Send" }).click()
}

test.beforeEach(async ({ page, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 })
})

for (const url of ["/components/chat/", "/samples/chat/"])
  test(`a long prompt unfolds and folds again on ${url}, and the page never scrolls sideways`, async ({ page }) => {
    await page.goto(url)
    const last = page.getByRole("region", { name: "Conversation" }).getByText("Leave out the hours of people on leave.")
    const more = page.getByRole("button", { name: "Show the whole prompt" })
    await expect(more).toHaveAttribute("aria-expanded", "false")
    await expect(last).not.toBeInViewport()
    expect(await sidewaysScroll(page)).toBe(0)

    await more.click()
    const less = page.getByRole("button", { name: "Show less" })
    await expect(less).toHaveAttribute("aria-expanded", "true")
    await last.scrollIntoViewIfNeeded()
    await expect(last).toBeInViewport()
    expect(await sidewaysScroll(page)).toBe(0)

    await less.click()
    await expect(more).toBeInViewport()
    await expect(last).not.toBeInViewport()
  })

test("untrusted text loads nothing, runs nothing and scrolls inside itself", async ({ page }) => {
  const loaded: string[] = []
  page.on("request", (request) => {
    if (request.url().includes("untrusted.example")) loaded.push(request.url())
  })
  await page.goto("/samples/chat/")
  await send(page, UNTRUSTED)
  await page.getByRole("button", { name: "Show the whole prompt" }).last().click()

  const text = page.locator("[data-slot=markdown]").nth(2)
  await expect(text.getByText("<b>raw</b>")).toBeVisible()
  await expect(text.locator("img, b, a a")).toHaveCount(0)
  expect(await text.getByRole("link").evaluateAll((links) => links.map((link) => [link.textContent, link.getAttribute("href")]))).toEqual([
    ["a page", "https://untrusted.example/page"],
    ["a picture", "https://untrusted.example/picture.png"],
    ["a badge", "https://untrusted.example/build"],
  ])
  for (const block of [text.locator("pre"), text.locator("div:has(> table)")]) {
    const [inside, shown, right, edge] = await block.evaluate((element) => [
      element.scrollWidth,
      element.clientWidth,
      element.getBoundingClientRect().right,
      element.closest("[data-slot=bubble-content]")!.getBoundingClientRect().right,
    ])
    expect(inside).toBeGreaterThan(shown)
    expect(right).toBeLessThanOrEqual(edge)
  }
  expect(await sidewaysScroll(page)).toBe(0)
  expect(loaded).toEqual([])
})

test("short text has no fold button, and Tab opens a fold when it reaches a hidden link", async ({ page }) => {
  await page.goto("/samples/chat/")
  await send(page, "Thank you")
  await expect(page.getByText("Thank you")).toBeVisible()
  await expect(page.getByRole("button", { name: "Show the whole prompt" })).toHaveCount(1)

  await send(page, `${"One more line\n".repeat(12)}\n[the last line](https://example.com/)`)
  await expect(page.getByRole("button", { name: "Show the whole prompt" })).toHaveCount(2)
  await page.getByRole("link", { name: "the last line" }).focus()
  await expect(page.getByRole("button", { name: "Show less" })).toHaveCount(1)
})
