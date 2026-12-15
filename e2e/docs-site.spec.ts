import { expect, test, type Page } from "@playwright/test"

const APP = "/demos/docs-site/app/"

const openMenu = async (page: Page, isMobile: boolean) => {
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click()
}

test("the sidebar lists the docs in the order the README links them, then the rest", async ({ page, isMobile }) => {
  await page.goto(APP)
  await openMenu(page, isMobile)
  const docs = page.locator("#starlight__sidebar .pages").nth(1).getByRole("link")
  await expect(docs).toHaveText(["Configuration", "Getting started", "Troubleshooting"])
})

test("a home link opens a doc, and its README anchor link returns home at that heading", async ({ page }) => {
  await page.goto(APP)
  await page.locator("main").getByRole("link", { name: "Getting started" }).click()
  await expect(page).toHaveURL(`${APP}docs/getting-started/#first-job`)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Getting started")

  await page.locator("main").getByRole("link", { name: "Install" }).click()
  await expect(page).toHaveURL(`${APP}#install`)
  await expect(page.getByRole("heading", { name: "Install" })).toBeInViewport()
})

test("the doc's image renders", async ({ page }) => {
  await page.goto(`${APP}docs/getting-started/`)
  const image = page.getByRole("img", { name: "A job moves from the queue to a worker and back on a retry" })
  await expect(image).toBeVisible()
  expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
})

test("llms.txt and each page's markdown answer", async ({ request }) => {
  const llms = await request.get(`${APP}llms.txt`)
  expect(llms.ok()).toBe(true)
  expect(await llms.text()).toContain("docs/getting-started/index.md")

  const markdown = await request.get(`${APP}docs/getting-started/index.md`)
  expect(markdown.ok()).toBe(true)
  expect(await markdown.text()).toMatch(/^# Getting started\n/)
})
