const { defineConfig, devices } = require("@playwright/test");

const ci = Boolean(process.env.CI);

module.exports = defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [["github"], ["html", { open: "never", title: "RizzyPrompts tests" }]] : "list",
  use: {
    baseURL: "http://localhost:5057",
    // Every test is recorded on GitHub, for the public report. Small videos keep it quick to open.
    trace: ci ? "on" : "retain-on-failure",
    video: ci ? { mode: "on", size: { width: 800, height: 450 } } : "off",
    screenshot: ci ? "on" : "only-on-failure",
  },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["Pixel 7"], testMatch: /layout/ },
  ],
  // Build the site first with: npm run build
  webServer: { command: "node e2e/server.js", url: "http://localhost:5057/api/prompt", reuseExistingServer: !ci, timeout: 180_000 },
});
