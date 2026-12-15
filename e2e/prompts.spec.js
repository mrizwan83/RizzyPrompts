const { card, expect, signIn, test } = require("./helpers");

test("a visitor can browse, search and copy a prompt", { tag: "@smoke" }, async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await expect(card(page, "five quick dinners")).toBeVisible();

  await page.getByLabel("Search prompts").fill("bentest");
  await expect(card(page, "edge cases")).toBeVisible();
  await expect(card(page, "five quick dinners")).toHaveCount(0);

  await page.getByLabel("Search prompts").fill("");
  await card(page, "five quick dinners").getByRole("button", { name: "#cooking" }).click();
  await expect(card(page, "five quick dinners")).toBeVisible();
  await expect(card(page, "edge cases")).toHaveCount(0);

  await page.getByRole("button", { name: "Copy prompt" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Plan five quick dinners from what is already in my fridge.");
});

test("signing in offers Google and GitHub", { tag: "@smoke" }, async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Create Post" })).toHaveCount(0);
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in with GitHub" })).toBeVisible();
});

test("post a prompt, edit it and delete it", { tag: "@smoke" }, async ({ context, page }) => {
  await signIn(context, "cara");
  await page.goto("/");
  await page.getByRole("link", { name: "Create Post" }).click();
  await page.getByLabel("Your AI Prompt").fill("Explain this bug to a five year old.");
  await page.getByLabel("Tag").fill("#kindness");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(card(page, "Explain this bug")).toContainText("#kindness");

  await page.getByRole("link", { name: "profile" }).click();
  await expect(page.getByRole("heading", { name: "My Profile" })).toBeVisible();
  await card(page, "Explain this bug").getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Your AI Prompt")).toHaveValue("Explain this bug to a five year old.");
  await page.getByLabel("Your AI Prompt").fill("Explain this bug to a busy manager.");
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(card(page, "to a busy manager")).toBeVisible();

  await page.getByRole("link", { name: "profile" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await card(page, "to a busy manager").getByRole("button", { name: "Delete" }).click();
  await expect(card(page, "to a busy manager")).toHaveCount(0);
  await page.goto("/");
  await expect(card(page, "edge cases")).toBeVisible();
  await expect(card(page, "to a busy manager")).toHaveCount(0);
});

test("one vote each, and it can be changed", async ({ context, page }) => {
  await signIn(context, "ben");
  await page.goto("/");
  const prompt = card(page, "rainy weekend");
  const count = (name) => prompt.locator("div:has(> div > img[alt='" + name + "']) > span");
  await prompt.getByRole("button", { name: "Upvote" }).click();
  await expect(count("upvotes")).toHaveText("1");
  await expect(prompt.getByRole("button", { name: "Upvote" })).toHaveCount(0);
  await page.reload();
  await expect(count("upvotes")).toHaveText("1");

  await prompt.getByRole("button", { name: "Change My Vote!" }).click();
  await expect(count("upvotes")).toHaveText("0");
  await prompt.getByRole("button", { name: "Downvote" }).click();
  await expect(count("downvotes")).toHaveText("1");
});

test("nobody can change someone else's prompt or read emails", async ({ context, page, request }) => {
  const list = await request.get("/api/prompt");
  expect(await list.text()).not.toContain("@example.com");
  const theirs = (await list.json()).find((prompt) => prompt.tag === "testing");
  const url = `/api/prompt/${theirs._id}`;
  const change = { data: { prompt: "Changed", tag: "changed" } };

  expect((await request.patch(url, change)).status()).toBe(401);
  expect((await request.delete(url)).status()).toBe(401);
  expect((await request.post("/api/prompt/new", change)).status()).toBe(401);
  expect((await request.patch(`${url}/upvote`)).status()).toBe(401);

  await signIn(context, "ana");
  await page.goto("/");
  expect((await page.request.patch(url, change)).status()).toBe(403);
  expect((await page.request.delete(url)).status()).toBe(403);
  await expect(card(page, "edge cases")).toBeVisible();
});
