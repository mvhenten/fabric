import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:4321" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // Android calls a touch a scroll after 8px, and desktop Chromium after 15px.
    { name: "phone", use: { ...devices["Pixel 7"], launchOptions: { args: ["--touch-slop-distance=8"] } } },
  ],
  webServer: { command: "npm run dev -- --port 4321 --strictPort", url: "http://localhost:4321", reuseExistingServer: true },
})
