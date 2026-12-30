import { expect, test } from "@playwright/test";

test("a shared link applies its filters", async ({ page }) => {
  await page.goto("/?q=kill&category=combat-pvp&tag=pvp&tag=killmails");
  await expect(page.getByLabel("Search tools")).toHaveValue("kill");
  await expect(page.getByLabel("Category", { exact: true })).toHaveValue(
    "combat-pvp",
  );
  await expect(page.getByLabel("pvp", { exact: true })).toBeChecked();
  await expect(page.getByRole("heading", { name: "zKillboard" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "zKillboard" }),
  ).toBeInViewport();
  await expect(page.getByRole("heading", { name: "EVETycoon" })).toBeHidden();
});

test("changing and resetting filters updates the address", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search tools").fill("eve & co");
  await page
    .getByLabel("Category", { exact: true })
    .selectOption("markets-trade");
  await page.getByLabel("trade", { exact: true }).check();
  await expect(page).toHaveURL(
    "/?q=eve+%26+co&category=markets-trade&tag=trade",
  );
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page).toHaveURL("/");
});

test("unknown or hostile filter values are harmless", async ({ page }) => {
  await page.goto(
    "/?category=nope&tag=nope&q=" +
      encodeURIComponent('"><img src=x onerror=alert(1)>'),
  );
  await expect(page.getByText("No tools match these filters.")).toBeVisible();
  await expect(page.getByLabel("Category", { exact: true })).toHaveValue("");
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
});
