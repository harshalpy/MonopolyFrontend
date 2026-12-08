import { z } from "zod";
import { listMatches } from "@/lib/api/matches";
import { it, vi, expect, describe } from "vitest";
import { call, ApiError, withQuery, retryMessage } from "@/lib/api/client";

const errorBody = (code: string, message: string) =>
    JSON.stringify({ error: { code, message, requestId: "req-1" } });

describe("browser API client", () => {
    it("validates a good response and sends JSON bodies with the method", async () => {
        const fetchMock = vi
            .fn<typeof fetch>()
            .mockResolvedValue(new Response(JSON.stringify({ ok: true })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            call("/api/v1/x", z.object({ ok: z.boolean() }), { a: 1 }, "PUT")
        ).resolves.toEqual({
            ok: true,
        });
        const [, init] = fetchMock.mock.calls[0] ?? [];
        expect(init).toMatchObject({ method: "PUT", body: '{"a":1}' });
        expect(init?.signal).toBeInstanceOf(AbortSignal);
    });

    it("maps the Backend's error body to an ApiError with status and code", async () => {
        vi.stubGlobal(
            "fetch",
            vi
                .fn<typeof fetch>()
                .mockResolvedValue(
                    new Response(errorBody("ROOM_KICKED", "The host removed you"), { status: 403 })
                )
        );

        const error = await call("/api/v1/rooms/AB12CD", z.unknown()).catch((e: unknown) => e);
        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({
            status: 403,
            code: "ROOM_KICKED",
            message: "The host removed you",
        });
    });

    it("turns 429 into a friendly retry message using Retry-After", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn<typeof fetch>().mockResolvedValue(
                new Response(errorBody("RATE_LIMITED", "Too many requests"), {
                    status: 429,
                    headers: { "Retry-After": "42" },
                })
            )
        );

        await expect(call("/api/v1/me", z.unknown())).rejects.toMatchObject({
            status: 429,
            code: "RATE_LIMITED",
            message: "You're going a little fast. Try again in 42 seconds.",
        });
        expect(retryMessage(null)).toBe("You're going a little fast. Try again in a moment.");
        expect(retryMessage("1")).toBe("You're going a little fast. Try again in 1 second.");
    });

    it("reports a timeout and a dead network as ApiErrors", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn<typeof fetch>().mockRejectedValue(new DOMException("slow", "TimeoutError"))
        );
        await expect(call("/api/v1/me", z.unknown())).rejects.toMatchObject({ code: "TIMEOUT" });

        vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new TypeError("offline")));
        await expect(call("/api/v1/me", z.unknown())).rejects.toMatchObject({ code: "NETWORK" });
    });

    it("builds list queries and leaves out empty values", async () => {
        expect(withQuery("/a", { limit: 10, before: undefined })).toBe("/a?limit=10");
        expect(withQuery("/a", {})).toBe("/a");

        const fetchMock = vi
            .fn<typeof fetch>()
            .mockResolvedValue(new Response(JSON.stringify({ matches: [], nextBefore: null })));
        vi.stubGlobal("fetch", fetchMock);
        await listMatches({ limit: 5, before: "cursor 1" });
        expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/v1/me/matches?limit=5&before=cursor+1");
    });
});
