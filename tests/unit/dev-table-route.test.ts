import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SITE, PRIVATE_PATHS } from "@/lib/seo";
// @vitest-environment node
import { it, vi, expect, describe } from "vitest";
import { previewParams } from "@/features/dev/preview-params";
import DevTablePage, { metadata } from "@/app/(dev)/dev/table/page";

const search = Promise.resolve({});

describe("/dev/table", () => {
    it("is a 404 in production builds", () => {
        vi.stubEnv("NODE_ENV", "production");

        expect(() => DevTablePage({ searchParams: search })).toThrow(
            "NEXT_HTTP_ERROR_FALLBACK;404"
        );
    });

    it("renders the preview in development", () => {
        vi.stubEnv("NODE_ENV", "development");

        expect(DevTablePage({ searchParams: search })).toBeTruthy();
    });

    it("stays out of search: noindex, blocked in robots.txt, and missing from the sitemap", () => {
        expect(metadata.robots).toEqual({ index: false, follow: false });
        expect(PRIVATE_PATHS).toContain("/dev/");
        expect(robots().rules).toHaveProperty("disallow", expect.arrayContaining(["/dev/"]));
        expect(sitemap().some((entry) => entry.url.startsWith(`${SITE.url}/dev`))).toBe(false);
    });
});

describe("preview query params", () => {
    it("reads the view, seat count, and whose turn it is", () => {
        expect(previewParams({ view: "lobby", players: "5", myTurn: "1" })).toEqual({
            view: "lobby",
            players: 5,
            myTurn: true,
        });
    });

    it("falls back to a three-seat table and clamps the seat count", () => {
        expect(previewParams({})).toEqual({ view: "table", players: 3, myTurn: false });
        expect(previewParams({ view: "nope", players: "9" })).toMatchObject({
            view: "table",
            players: 5,
        });
        expect(previewParams({ players: ["1", "4"] }).players).toBe(2);
        expect(previewParams({ players: "abc" }).players).toBe(3);
    });
});
