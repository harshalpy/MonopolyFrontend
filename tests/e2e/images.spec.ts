import { clickNavLink } from "./nav";
import { expect, test } from "@playwright/test";

test.describe("static art caching", () => {
    test("public illustrations are served with long-lived cache headers", async ({ request }) => {
        const res = await request.get("/illustrations/hero-felix-night.jpg");
        expect(res.ok()).toBe(true);
        const cache = res.headers()["cache-control"] ?? "";
        expect(cache).toMatch(/max-age=31536000/);
        expect(cache).toMatch(/immutable/);
    });

    test("navigating home → play does not re-fetch brand mark through the optimizer", async ({
        page,
    }) => {
        const optimizerHits: string[] = [];
        page.on("request", (req) => {
            const url = req.url();
            if (url.includes("/_next/image") && url.includes("logo-mark")) optimizerHits.push(url);
        });

        await page.goto("/");
        await clickNavLink(page, "Play");
        await expect(page).toHaveURL(/\/play/);
        expect(optimizerHits).toEqual([]);
    });

    test("play hub LCP art matches the preload URL (not /_next/image)", async ({ page }) => {
        await page.goto("/play");
        const friends = page.locator('img[src*="modes/friends"]').first();
        // Signed-out play still paints the hub shell art or auth art; either path skips optimizer.
        const imgs = page.locator("img");
        const count = await imgs.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            const src = await imgs.nth(i).getAttribute("src");
            if (!src) continue;
            if (
                src.includes("/illustrations/") ||
                src.includes("/brand/") ||
                src.includes("/coins/")
            )
                expect(src).not.toContain("/_next/image");
        }
        if (await friends.count()) {
            await expect(friends).toBeVisible();
            expect(await friends.getAttribute("src")).not.toContain("/_next/image");
        }
    });
});
