import { afterEach, describe, expect, it } from "vitest";
import { assetUrl, isStaticAssetUrl } from "@/lib/asset-url";

const KEY = "NEXT_PUBLIC_ASSET_BASE_URL";

describe("assetUrl", () => {
    afterEach(() => {
        delete process.env[KEY];
    });

    it("leaves paths alone when the CDN base is unset", () => {
        delete process.env[KEY];
        expect(assetUrl("/cards/deck/money-3.webp")).toBe("/cards/deck/money-3.webp");
        expect(assetUrl("/api/v1/avatars/x.webp?v=1")).toBe("/api/v1/avatars/x.webp?v=1");
    });

    it("keeps shipped art on this site even when a CDN base is set", () => {
        process.env[KEY] = "https://cdn.example/empiredeal/";
        expect(assetUrl("/cards/deck/money-3.webp")).toBe("/cards/deck/money-3.webp");
        expect(assetUrl("/bots/ava.jpg")).toBe("/bots/ava.jpg");
        expect(assetUrl("bots/ava.jpg")).toBe("/bots/ava.jpg");
        expect(assetUrl("/api/v1/avatars/x.webp")).toBe("/api/v1/avatars/x.webp");
        expect(assetUrl("https://other/x.png")).toBe("https://other/x.png");
    });
});

describe("isStaticAssetUrl", () => {
    it("recognizes public and CDN art, not uploads or Google photos", () => {
        expect(isStaticAssetUrl("/bots/ava.jpg")).toBe(true);
        expect(isStaticAssetUrl("/coins/gold.png")).toBe(true);
        expect(isStaticAssetUrl("https://cdn.example/empiredeal/illustrations/hero.jpg")).toBe(
            true
        );
        expect(isStaticAssetUrl("/api/v1/avatars/u1.jpg")).toBe(false);
        expect(isStaticAssetUrl("https://lh3.googleusercontent.com/a/xyz")).toBe(false);
    });
});
