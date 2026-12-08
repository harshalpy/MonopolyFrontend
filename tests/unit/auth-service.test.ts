import { it, vi, expect, describe } from "vitest";
import { getSocialProviders } from "@/services/auth";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const stubFetch = (response: Response | Error) =>
    vi.stubGlobal(
        "fetch",
        vi.fn(() =>
            response instanceof Error ? Promise.reject(response) : Promise.resolve(response)
        )
    );

describe("getSocialProviders", () => {
    it("returns the providers the Backend has turned on, ignoring unknown ones", async () => {
        stubFetch(Response.json({ emailPassword: true, social: ["google", "github"] }));

        await expect(getSocialProviders()).resolves.toEqual(["google"]);
        expect(fetch).toHaveBeenCalledWith(
            new URL("http://127.0.0.1:6060/api/v1/auth/providers"),
            expect.objectContaining({ headers: { Accept: "application/json" } })
        );
    });

    it("falls back to email only when the Backend is unreachable", async () => {
        stubFetch(new TypeError("fetch failed"));
        await expect(getSocialProviders()).resolves.toEqual([]);
    });

    it("falls back to email only on an error response", async () => {
        stubFetch(
            Response.json(
                { error: { code: "INTERNAL_ERROR", message: "Unexpected", requestId: "req-1" } },
                { status: 500 }
            )
        );
        await expect(getSocialProviders()).resolves.toEqual([]);
    });
});
