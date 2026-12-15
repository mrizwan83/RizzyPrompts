const { test: base, expect } = require("@playwright/test");
const { encode } = require("next-auth/jwt");
const { SECRET, people } = require("./people");

// Every test fails if the page crashes or the server breaks.
const test = base.extend({
  page: async ({ context, page }, use) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(`page error: ${error.message}`));
    page.on("response", (res) => res.status() >= 500 && problems.push(`${res.status()} ${res.url()}`));
    await context.route((url) => url.hostname !== "localhost", (route) => route.abort());
    await use(page);
    expect(problems).toEqual([]);
  },
});

// Google and GitHub handle the real sign-in. Tests start just after it, with a session only the test server accepts.
async function signIn(context, name) {
  const { email, username } = people[name];
  const value = await encode({ token: { email, name: username }, secret: SECRET });
  await context.addCookies([{ name: "next-auth.session-token", value, url: "http://localhost", httpOnly: true }]);
}

const card = (page, text) => page.locator(".prompt_card", { hasText: text });

module.exports = { card, expect, signIn, test };
