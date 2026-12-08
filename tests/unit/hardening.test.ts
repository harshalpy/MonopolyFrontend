import { ApiError } from "@/lib/api/client";
import type * as RoomsApi from "@/lib/api/rooms";
import { realtimeTicket } from "@/lib/api/rooms";
import { safeCallbackUrl } from "@/features/auth/auth-next";
import { it, vi, expect, describe, afterEach } from "vitest";
import { RoomConnection } from "@/features/game/room-connection";

vi.mock("@/lib/api/rooms", async (importOriginal) => ({
    ...(await importOriginal<typeof RoomsApi>()),
    realtimeTicket: vi.fn(),
}));

afterEach(() => {
    vi.useRealTimers();
    vi.mocked(realtimeTicket).mockReset();
});

describe("safeCallbackUrl", () => {
    it("keeps same-origin paths and rejects ones a browser would send elsewhere", () => {
        expect(safeCallbackUrl("/daily")).toBe("/daily");
        expect(safeCallbackUrl("//evil.example")).toBe("/");
        expect(safeCallbackUrl("/\\evil.example")).toBe("/");
        expect(safeCallbackUrl("https://evil.example")).toBe("/");
    });
});

describe("RoomConnection", () => {
    it("never reconnects after it's closed, even with a retry pending", async () => {
        vi.useFakeTimers();
        vi.mocked(realtimeTicket).mockRejectedValue(new Error("offline"));
        const connection = new RoomConnection("ABCDEF");
        await connection.connect();
        expect(connection.getSnapshot().status).toBe("reconnecting");
        connection.close();
        await vi.advanceTimersByTimeAsync(30_000);
        expect(realtimeTicket).toHaveBeenCalledTimes(1);
        expect(connection.getSnapshot().status).toBe("closed");
    });

    it("stops retrying when the session has ended", async () => {
        vi.useFakeTimers();
        vi.mocked(realtimeTicket).mockRejectedValue(new ApiError("Log in", 401));
        const connection = new RoomConnection("ABCDEF");
        await connection.connect();
        await vi.advanceTimersByTimeAsync(30_000);
        expect(realtimeTicket).toHaveBeenCalledTimes(1);
        expect(connection.getSnapshot().error).toMatch(/Log in again/);
    });
});
