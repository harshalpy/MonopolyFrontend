import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
    testDir: "./tests/e2e",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 2 : 0,
    reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
    use: {
        baseURL,
        trace: "on-first-retry",
    },
    projects: [
        { name: "Desktop Chrome", use: { ...devices["Desktop Chrome"] } },
        // CI installs Chromium only, so these keep the device viewport without WebKit.
        { name: "iPhone 13", use: { ...devices["iPhone 13"], browserName: "chromium" } },
        { name: "iPad Pro", use: { ...devices["iPad Pro 11"], browserName: "chromium" } },
        {
            name: "Desktop 1280",
            use: {
                ...devices["Desktop Chrome"],
                viewport: { width: 1280, height: 800 },
            },
        },
    ],
    webServer: {
        command: `bunx next start --hostname 127.0.0.1 --port ${PORT}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
    },
});
