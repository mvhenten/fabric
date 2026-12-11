import { expect, test } from "@playwright/test"

test("the sidebar collapses to icons and remembers it", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones use the tab bar")
  await page.goto("/")
  await page.getByRole("button", { name: "Collapse the sidebar" }).click()
  await expect(page.getByRole("button", { name: "Expand the sidebar" })).toBeVisible()
  await page.reload()
  await expect(page.getByRole("button", { name: "Expand the sidebar" })).toBeVisible()
})

test("phones get a floating tab bar instead of the sidebar", async ({ page, isMobile }) => {
  test.skip(!isMobile, "desktop shows the sidebar")
  await page.goto("/")
  await expect(page.getByRole("button", { name: "Collapse the sidebar" })).toBeHidden()
  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Projects" }).click()
  await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible()
})

test("the search lives in the link, and an item opens in the right-hand panel", async ({ page }) => {
  await page.goto("/projects")
  await page.getByLabel("Search projects").fill("search")
  await expect(page).toHaveURL(/q=search/)
  await page.getByRole("button", { name: /Search cleanup/ }).click()
  const panel = page.getByRole("complementary", { name: "Search cleanup" })
  await expect(panel).toBeVisible()
  await page.getByRole("button", { name: "Close", exact: true }).click()
  await expect(panel).toBeHidden()
})

test("the theme switches to dark and stays", async ({ page }) => {
  await page.goto("/settings")
  await page.getByLabel("Theme").selectOption("dark")
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/dark/)
})
