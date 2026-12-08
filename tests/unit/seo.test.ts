import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import manifest from "@/app/manifest";
// @vitest-environment node
import { it, expect, describe } from "vitest";
import { metadata as loginMetadata } from "@/app/login/page";
import { metadata as settingsMetadata } from "@/app/settings/page";
import { metadata as matchMetadata } from "@/app/matches/[id]/page";
import { metadata as cardsMetadata } from "@/app/(marketing)/cards/page";
import { metadata as rulesMetadata } from "@/app/(marketing)/rules/page";
import {
    SITE,
    jsonLd,
    pageMetadata,
    PRIVATE_PATHS,
    privateMetadata,
    absoluteUrl,
    absoluteAsset,
} from "@/lib/seo";

describe("sitemap", () => {
    it("lists the public pages with absolute URLs and leaves private ones out", () => {
        const urls = sitemap().map((entry) => entry.url);

        expect(urls).toContain(SITE.url);
        expect(urls).toContain(`${SITE.url}/how-to-play`);
        expect(urls).toContain(`${SITE.url}/rules`);
        expect(urls).toContain(`${SITE.url}/cards`);
        expect(urls).not.toContain(`${SITE.url}/login`);
        expect(urls.every((url) => url.startsWith(SITE.url))).toBe(true);
        for (const path of PRIVATE_PATHS) {
            expect(urls.some((url) => url.startsWith(`${SITE.url}${path}`))).toBe(false);
        }
    });

    it("uses a single-scheme absolute URL for the homepage image", () => {
        const home = sitemap().find((entry) => entry.url === SITE.url);
        const image = home?.images?.[0];
        expect(image).toBeTruthy();
        expect(image).toMatch(/^https?:\/\//);
        expect(image).not.toMatch(/^https?:\/\/.+https?:\/\//);
        expect(image).toBe(
            SITE.image.url.startsWith("http") ? SITE.image.url : `${SITE.url}${SITE.image.url}`
        );
    });
});

describe("robots", () => {
    it("allows the site, blocks account pages, and points to the sitemap", () => {
        const result = robots();

        expect(result.rules).toMatchObject({ userAgent: "*", allow: "/" });
        expect(result.rules).toHaveProperty(
            "disallow",
            expect.arrayContaining(["/settings", "/api/", "/matches/", "/login"])
        );
        expect(result.sitemap).toBe(`${SITE.url}/sitemap.xml`);
    });
});

describe("manifest", () => {
    it("names the app and uses the site's dark theme", () => {
        expect(manifest()).toMatchObject({
            short_name: "Deal Empire",
            start_url: "/",
            theme_color: SITE.themeColor,
        });
    });
});

describe("page metadata", () => {
    it("gives an indexed page a canonical URL and a full share preview", () => {
        const meta = pageMetadata({ title: "Cards", description: "Every card.", path: "/cards" });

        expect(meta.alternates?.canonical).toBe("/cards");
        expect(meta.openGraph).toMatchObject({
            url: "/cards",
            title: "Cards · Deal Empire",
            images: [SITE.image],
        });
        expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    });

    it("keeps account screens out of search results", () => {
        expect(privateMetadata("Settings").robots).toEqual({ index: false, follow: false });
        expect(settingsMetadata.robots).toEqual({ index: false, follow: false });
        expect(matchMetadata.robots).toEqual({ index: false, follow: false });
        expect(loginMetadata.robots).toEqual({ index: false, follow: false });
    });

    it("keeps the homepage meta description short for SERPs", () => {
        expect(SITE.description.length).toBeLessThanOrEqual(160);
        expect(SITE.fullDescription.length).toBeGreaterThan(SITE.description.length);
    });

    it("does not double-prefix absolute asset URLs", () => {
        expect(absoluteUrl("https://cdn.example/og.jpg")).toBe("https://cdn.example/og.jpg");
        expect(absoluteUrl("/rules")).toBe(`${SITE.url}/rules`);
        expect(absoluteAsset("/brand/og-image.jpg")).toMatch(/\/brand\/og-image\.jpg$/);
        if (absoluteAsset("/brand/og-image.jpg").startsWith("http")) {
            expect(absoluteAsset("/brand/og-image.jpg")).not.toMatch(/^https?:\/\/.+https?:\/\//);
        }
    });

    it("targets Monopoly Deal search intent while keeping the Deal Empire brand", () => {
        expect(SITE.name).toBe("Deal Empire");
        expect(SITE.tagline.toLowerCase()).toContain("play monopoly deal online free");
        expect(SITE.description.toLowerCase()).toContain("play monopoly deal online free");
        expect(SITE.keywords).toEqual(
            expect.arrayContaining([
                "Monopoly Deal",
                "Monopoly Deal rules",
                "Monopoly Deal online",
                "play Monopoly Deal online",
                "play Monopoly Deal online free",
                "Monopoly Deal multiplayer",
                "Monopoly Deal cards",
                "Monopoly Deal alternative",
                "free Monopoly Deal online",
            ])
        );
        expect(String(cardsMetadata.title).toLowerCase()).toContain("monopoly deal");
        expect(String(cardsMetadata.description).toLowerCase()).toContain("monopoly deal");
        expect(String(rulesMetadata.title).toLowerCase()).toContain("monopoly deal rules");
        expect(String(rulesMetadata.description).toLowerCase()).toContain("monopoly deal rules");
    });

    it("describes the cards page for search", () => {
        expect(cardsMetadata.alternates?.canonical).toBe("/cards");
        expect(String(cardsMetadata.description).length).toBeGreaterThan(100);
    });

    it("describes the rules page for Monopoly Deal rules searches", () => {
        expect(rulesMetadata.alternates?.canonical).toBe("/rules");
        expect(String(rulesMetadata.description).length).toBeGreaterThan(100);
    });

    it("escapes HTML in structured data", () => {
        expect(jsonLd({ name: "</script>" }).__html).not.toContain("</script>");
    });
});
