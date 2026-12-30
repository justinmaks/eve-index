import { expect, test } from "@playwright/test";

test("Enter in the tool filter keeps the filter instead of reloading", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.getByLabel("Search tools");
  await search.fill("zkillboard");
  await search.press("Enter");
  await expect(page.getByRole("heading", { name: "EVETycoon" })).toBeHidden();
  await expect(search).toHaveValue("zkillboard");
  expect(new URL(page.url()).search).toBe("?q=zkillboard");
});

test("filters are reapplied after navigating back", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search tools").fill("zkillboard");
  await expect(page.getByRole("heading", { name: "EVETycoon" })).toBeHidden();
  await page.goto("/about/");
  await page.goBack();
  await expect(page.getByLabel("Search tools")).toHaveValue("zkillboard");
  await expect(page.getByRole("heading", { name: "EVETycoon" })).toBeHidden();
});

test("unknown URLs return a not-found page", async ({ page }) => {
  const response = await page.goto("/sites/not-a-real-tool/");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
});

test("search excerpts leave out the shared page header", async ({ page }) => {
  await page.goto("/search/");
  await page.getByLabel("Search the full index").fill("combat pvp");
  const results = page.locator("[data-search-results]");
  await expect(results.getByRole("listitem").first()).toBeVisible();
  await expect(results).not.toContainText("TQ STATUS");
});

test("a failed favicon falls back to the tool's initial", async ({ page }) => {
  await page.route("https://zkillboard.com/favicon.ico", (route) =>
    route.abort(),
  );
  await page.goto("/sites/zkillboard/");
  await expect(page.locator("[data-favicon-fallback]")).toBeVisible();
  await expect(page.locator("[data-favicon-image]")).toBeHidden();
});
