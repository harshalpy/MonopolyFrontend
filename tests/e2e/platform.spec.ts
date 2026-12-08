import { expect, test } from "@playwright/test";

test("HSTS and an enforcing CSP that allows Turnstile ship on every page", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    expect(headers["strict-transport-security"]).toMatch(/max-age=\d+/);
    const csp = headers["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("https://challenges.cloudflare.com");
    expect(csp).toMatch(/connect-src [^;]*wss?:\/\//);
    expect(csp).toContain("frame-ancestors 'none'");
});

test("/daily shows the Daily Deal whether or not the Backend is up", async ({ page }) => {
    const response = await page.goto("/daily");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("One turn. One win.");
    await expect(
        page
            .getByText("Create a free account to play")
            .or(page.getByText("Today's Daily Deal can't load right now"))
    ).toBeVisible();
});

test("/learn shows the tutorial whether or not the Backend is up", async ({ page }) => {
    const response = await page.goto("/learn");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Learn by playing");
});

test("the development-only table preview is a 404 in production", async ({ page, request }) => {
    const response = await page.goto("/dev/table?view=table&myTurn=1");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("region", { name: "Your area" })).toHaveCount(0);
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /dev/");
});

test("a match page is private and rejects malformed ids", async ({ page, request }) => {
    await page.goto("/matches/7b0f6a52-2f5e-4c1e-9d55-3c1f0e1b2a90");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByText(/Log in to see your matches|couldn't|Couldn't/)).toBeVisible();

    await page.goto("/matches/not-a-match");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This deal fell through.");
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /matches/");
});

test("the card gallery filters by type", async ({ page }) => {
    await page.goto("/cards");
    await expect(page.getByRole("img", { name: "Hostile Takeover card" })).toBeVisible();
    await page.getByRole("button", { name: "Wild", exact: true }).click();
    await expect(page.getByRole("img", { name: "Spectrum Wild card" })).toBeVisible();
    await expect(page.getByRole("img", { name: "Hostile Takeover card" })).toHaveCount(0);
});
