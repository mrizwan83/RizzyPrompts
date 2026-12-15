const { default: AxeBuilder } = require("@axe-core/playwright");
const { card, expect, signIn, test } = require("./helpers");

async function check(page, name) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra, `${name} scrolls sideways`).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${name}: ${id} ${nodes[0].html.slice(0, 120)}`)).toEqual([]);
}

test("every page fits the screen and passes the accessibility checks", async ({ context, page }) => {
  await page.goto("/");
  await expect(card(page, "five quick dinners")).toBeVisible();
  await check(page, "home");

  await signIn(context, "ana");
  for (const [path, heading] of [["/create-prompt", "Create Post"], ["/profile", "My Profile"]]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    if (path === "/profile") await expect(card(page, "five quick dinners")).toBeVisible();
    await check(page, path);
  }
});
