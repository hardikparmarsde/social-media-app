import { defineConfig, devices } from "@playwright/test";

// Starts the API on an in-memory database (with demo data) and the Vite dev server, then runs e2e/.
// Expects the API repo next to this one: ../social-media-api
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://localhost:5173", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npm run dev:memory",
      cwd: "../social-media-api",
      url: "http://localhost:5000/health",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: "npm run dev -- --port 5173 --strictPort",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
