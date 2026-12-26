import { expect, test } from "@playwright/test"

const APP = "/demos/agent-super-harness/app/"

test("a session's persona opens from its header, and Back closes it", async ({ page }) => {
  await page.goto(`${APP}?session=s-7f3a`)
  await page.getByRole("link", { name: "Builder" }).click()
  const persona = page.getByRole("complementary", { name: "Builder" })
  await expect(persona.getByRole("link", { name: "Fix flaky checkout test on Safari" })).toBeVisible()
  await expect(page).toHaveURL(`${APP}?session=s-7f3a&persona=Builder`)

  await page.goBack()
  await expect(persona).toHaveCount(0)
  await expect(page.getByRole("heading", { name: "Retry webhook deliveries with backoff" })).toBeVisible()
})

test("a link in a table cell opens its own item, not the row's", async ({ page }) => {
  await page.goto(`${APP}?section=turns`)
  const link = page.getByRole("row").nth(1).getByRole("link")
  const title = (await link.textContent())!
  await link.click()
  await expect(page.getByRole("heading", { name: title })).toBeVisible()
  await expect(page.getByRole("complementary", { name: /^Turn #/ })).toHaveCount(0)
})
