import { expect, test } from "@playwright/test";

const PAGES = [
    { path: "/", heading: /Build your empire/i },
    { path: "/play", heading: /Create a room|Log in to take your seat/i },
    { path: "/online", heading: /Pull up a chair with players everywhere/i },
    { path: "/how-to-play", heading: /Monopoly Deal/i },
    { path: "/modes", heading: /Play Monopoly Deal online your way/i },
] as const;

for (const pageInfo of PAGES) {
    test(`${pageInfo.path} keeps the primary heading visible`, async ({ page }) => {
        const response = await page.goto(pageInfo.path);
        expect(response?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(pageInfo.heading);
        const banner = page.getByRole("banner");
        await expect(banner).toBeVisible();
        // No horizontal page scroll from overflow at this viewport.
        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow).toBeLessThanOrEqual(1);
    });
}

test("home hero image is not routed through /_next/image", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator('img[alt*="Felix the fox"]').first();
    await expect(hero).toBeVisible();
    const src = await hero.getAttribute("src");
    expect(src).toBeTruthy();
    expect(src).not.toContain("/_next/image");
    expect(src).toMatch(/illustrations\/hero-felix-night/);
});
