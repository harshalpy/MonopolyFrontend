import { clickBannerLink } from "./nav";
import { expect, test } from "@playwright/test";

const ADSENSE = 'script[src^="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]';
const CSP = "content-security-policy";

test("HSTS and COOP ship on every page", async ({ request }) => {
    for (const path of ["/", "/login", "/play"]) {
        const headers = (await request.get(path)).headers();
        expect(headers["strict-transport-security"]).toBe(
            "max-age=63072000; includeSubDomains; preload"
        );
        expect(headers["cross-origin-opener-policy"]).toBe("same-origin-allow-popups");
    }
});

test("ads.txt is public and authorises the AdSense publisher", async ({ request }) => {
    const response = await request.get("/ads.txt");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/text\/plain/);
    const body = (await response.text()).trim();
    expect(body).toContain("google.com, pub-9302641020119367, DIRECT, f08c47fec0942fa0");
});

test("AdSense loads, and is allowed by the CSP, only on marketing pages", async ({ request }) => {
    for (const path of [
        "/",
        "/how-to-play",
        "/rules",
        "/cards",
        "/modes",
        "/coin-tables",
        "/get-the-app",
    ]) {
        const response = await request.get(path);
        expect(await response.text(), path).toContain("adsbygoogle.js?client=ca-pub-");
        expect(response.headers()[CSP], path).toContain("https://pagead2.googlesyndication.com");
        expect(response.headers()[CSP], path).toContain("https://googleads.g.doubleclick.net");
    }
    for (const path of ["/login", "/signup", "/forgot-password", "/settings", "/play", "/daily"]) {
        const response = await request.get(path);
        expect(await response.text(), path).not.toContain("adsbygoogle");
        expect(response.headers()[CSP], path).not.toMatch(/googlesyndication|doubleclick/);
        expect(response.headers()[CSP], path).toContain("https://challenges.cloudflare.com");
    }
});

test("leaving a marketing page for log in drops the AdSense script", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(ADSENSE)).toHaveCount(1);

    await clickBannerLink(page, "Log in");
    await expect(page).toHaveURL("/login");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Log in to your empire");
    await expect(page.locator(ADSENSE)).toHaveCount(0);
});

test("universal and app link files are served as JSON without redirects", async ({ request }) => {
    const apple = await request.get("/.well-known/apple-app-site-association", {
        maxRedirects: 0,
    });
    expect(apple.status()).toBe(200);
    expect(apple.headers()["content-type"]).toMatch(/^application\/json/);
    const aasa = (await apple.json()) as {
        applinks: { details: { appIDs: string[]; components: { "/": string }[] }[] };
    };
    expect(aasa.applinks.details[0]?.appIDs[0]).toMatch(/\.com\.dealempire\.app$/);
    expect(aasa.applinks.details[0]?.components.map((c) => c["/"])).toEqual([
        "/room/*",
        "/reset-password",
        "/auth/verify-email",
    ]);

    const android = await request.get("/.well-known/assetlinks.json", { maxRedirects: 0 });
    expect(android.status()).toBe(200);
    expect(android.headers()["content-type"]).toMatch(/^application\/json/);
    const links = (await android.json()) as { target: { package_name: string } }[];
    expect(links[0]?.target.package_name).toBe("com.dealempire.app");
});

test("a room URL with a malformed code is a 404 page", async ({ page }) => {
    for (const code of ["ABC", "AB12CD7", "AB-12C", "%3Cscript%3E"]) {
        await page.goto(`/room/${code}`);
        await expect(page.getByRole("heading", { level: 1 }), code).toHaveText(
            "This deal fell through."
        );
    }
});
