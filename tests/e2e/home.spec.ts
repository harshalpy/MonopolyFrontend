import { expect, test } from "@playwright/test";
import { clickBannerLink, expectCurrentNavLink, mainNav, openMobileNav } from "./nav";

test("home page shows the hero and navigation", async ({ page }) => {
    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Deal Empire · Play Monopoly Deal online free");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        /^Build your empire\. (\w+ sets and \d+M wins\.|Complete sets\. Bank cash\. Win\.)$/
    );
    const main = await mainNav(page);
    const nav = main ?? (await openMobileNav(page));
    await expect(nav.getByRole("link", { name: "Play", exact: true })).toBeVisible();
    const chrome = main ? page.getByRole("banner") : page.getByRole("dialog");
    if (main) await expect(main.getByRole("button", { name: "Learn" })).toBeVisible();
    else await expect(nav.getByRole("link", { name: "How to play" })).toBeVisible();
    await expect(chrome.getByRole("link", { name: "Get the app", exact: true })).toBeVisible();
    await expect(chrome.getByRole("link", { name: "Sign up", exact: true })).toBeVisible();
});

const PLAY_PAGES = [
    {
        link: "Daily Deal",
        title: "Daily Deal puzzle",
        url: "/daily",
        heading: "One turn. One win.",
    },
    {
        link: "Play online",
        title: "Monopoly Deal multiplayer online free",
        url: "/online",
        heading: "Pull up a chair with players everywhere.",
    },
    {
        link: "Coin tables",
        title: "Coin tables",
        url: "/coin-tables",
        heading: "Winner collects every entry.",
    },
];

const LEARN_PAGES = [
    {
        link: "How to play",
        title: "How to play Monopoly Deal style",
        url: "/how-to-play",
        heading: "Monopoly Deal–style rules. Three plays a turn.",
    },
    {
        link: "Rules",
        title: "Monopoly Deal rules and how to play",
        url: "/rules",
        heading: "Monopoly Deal rules, online.",
    },
    {
        link: "Cards",
        title: "Monopoly Deal style card list",
        url: "/cards",
        heading: "Every Monopoly Deal–style face in the deck.",
    },
    {
        link: "Modes",
        title: "Monopoly Deal online game modes",
        url: "/modes",
        heading: "Play Monopoly Deal online your way.",
    },
];

test("each navbar topic opens its own page", async ({ page }) => {
    await page.goto("/");
    const main = await mainNav(page);

    for (const topic of PLAY_PAGES) {
        if (main) await main.getByRole("link", { name: topic.link }).click();
        else await (await openMobileNav(page)).getByRole("link", { name: topic.link }).click();
        await expect(page).toHaveURL(topic.url);
        await expect(page).toHaveTitle(`${topic.title} · Deal Empire`);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(topic.heading);
        await expectCurrentNavLink(page, topic.link);
    }

    for (const topic of LEARN_PAGES) {
        if (main) {
            await main.getByRole("button", { name: "Learn" }).click();
            await page.getByRole("menuitem", { name: topic.link }).click();
        } else {
            await (await openMobileNav(page)).getByRole("link", { name: topic.link }).click();
        }
        await expect(page).toHaveURL(topic.url);
        await expect(page).toHaveTitle(`${topic.title} · Deal Empire`);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(topic.heading);
    }

    await clickBannerLink(page, "Get the app");
    await expect(page).toHaveURL("/get-the-app");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Take your empire everywhere."
    );
});

test("log in and sign up pages are reachable from the navbar", async ({ page }) => {
    await page.goto("/");

    await clickBannerLink(page, "Log in");
    await expect(page).toHaveURL("/login");
    await expect(page).toHaveTitle("Log in · Deal Empire");

    await page.getByRole("link", { name: "Sign up", exact: true }).first().click();
    await expect(page).toHaveURL("/signup");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Create your account");
});

test("security headers are applied", async ({ request }) => {
    const response = await request.get("/");
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");
    expect(response.headers()["x-frame-options"]).toBe("DENY");
    expect(response.headers()["x-powered-by"]).toBeUndefined();
});

test("pages ship canonical URLs, share previews, and structured data", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        /^https?:\/\/[^/]+\/?$/
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        /\/brand\/og-image\.jpg$/
    );
    const ld = JSON.parse(
        (await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}"
    );
    expect(ld["@graph"].map((node: { "@type": string }) => node["@type"])).toContain("VideoGame");

    await page.goto("/cards");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/cards$/);

    await page.goto("/settings");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("robots.txt and the sitemap are served", async ({ request }) => {
    const robotsTxt = await (await request.get("/robots.txt")).text();
    expect(robotsTxt).toContain("Disallow: /settings");
    expect(robotsTxt).toMatch(/Sitemap: .*\/sitemap\.xml/);

    const sitemapXml = await (await request.get("/sitemap.xml")).text();
    expect(sitemapXml).toContain("/how-to-play</loc>");
    expect(sitemapXml).toContain("/rules</loc>");
    expect(sitemapXml).not.toContain("/settings</loc>");
});

test("unknown routes return 404", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
});
