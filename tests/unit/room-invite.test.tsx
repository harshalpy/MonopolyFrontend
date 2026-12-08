import { ApiError } from "@/lib/api/client";
import { roomOptions } from "./room-fixtures";
import { RoomScreen } from "@/features/game/room-screen";
import { it, vi, expect, describe, beforeEach } from "vitest";
import { getRoomSummary, realtimeTicket } from "@/lib/api/rooms";
import { hasDirectJoin, allowDirectJoin } from "@/features/game/direct-join";
import { act, render, screen, waitFor, fireEvent } from "@testing-library/react";

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/auth-client", () => ({
    authClient: {
        useSession: () => ({
            data: { user: { id: "u2", name: "Felix Fox", email: "felix@example.test" } },
            isPending: false,
        }),
    },
}));
vi.mock("@/lib/api/rooms", () => ({ getRoomSummary: vi.fn(), realtimeTicket: vi.fn() }));

class FakeSocket {
    static readonly OPEN = 1;
    static last: FakeSocket | null = null;
    readyState = 0;
    sent: unknown[] = [];
    onopen: (() => void) | null = null;
    onmessage: ((event: { data: string }) => void) | null = null;
    onclose: ((event: { code: number }) => void) | null = null;
    constructor(readonly url: string) {
        FakeSocket.last = this;
    }
    send(data: string) {
        this.sent.push(JSON.parse(data));
    }
    close() {
        this.readyState = 3;
    }
}

const SUMMARY = {
    code: "AB12CD",
    host: { name: "Rosa", image: null },
    seats: { taken: 2, max: 4, bots: 1 },
    timeLimit: "10m",
    turnSeconds: 30,
    teams: false,
    setsToWin: 3,
    cashToWin: 15,
    createdAt: 1,
} as const;

const show = () => render(<RoomScreen code="AB12CD" options={roomOptions} providers={[]} />);

async function openSocket() {
    await waitFor(() => expect(FakeSocket.last).not.toBeNull());
    const socket = FakeSocket.last;
    if (!socket) throw new Error("no socket");
    act(() => {
        socket.readyState = FakeSocket.OPEN;
        socket.onopen?.();
    });
    return socket;
}

beforeEach(() => {
    sessionStorage.clear();
    FakeSocket.last = null;
    vi.stubGlobal("WebSocket", FakeSocket);
    router.replace.mockClear();
    vi.mocked(getRoomSummary).mockReset();
    vi.mocked(realtimeTicket).mockReset().mockResolvedValue("ws://test/ws?ticket=t");
});

describe("opening a shared /room/CODE link", () => {
    it("asks before joining, with the host and seats from GET /rooms/:code", async () => {
        vi.mocked(getRoomSummary).mockResolvedValue({ room: null, summary: SUMMARY });
        show();

        expect(await screen.findByRole("heading", { name: "Join this room?" })).toBeVisible();
        expect(screen.getByText("Hosted by Rosa")).toBeVisible();
        expect(screen.getByText(/2 of 4 seats taken/)).toBeVisible();
        expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", "/play");
        expect(getRoomSummary).toHaveBeenCalledWith("AB12CD");
        expect(realtimeTicket).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole("button", { name: "Join room AB12CD" }));
        const socket = await openSocket();
        expect(socket.sent).toEqual([{ type: "room.join", code: "AB12CD" }]);
        expect(hasDirectJoin("AB12CD")).toBe(true);
    });

    it("still asks when the Backend can't describe the room", async () => {
        vi.mocked(getRoomSummary).mockRejectedValue(new ApiError("Offline", 0, "NETWORK"));
        show();

        expect(await screen.findByRole("button", { name: "Join room AB12CD" })).toBeVisible();
        expect(screen.queryByText(/Hosted by/)).not.toBeInTheDocument();
        expect(realtimeTicket).not.toHaveBeenCalled();
    });

    it("says the room isn't available when the code doesn't exist, without connecting", async () => {
        vi.mocked(getRoomSummary).mockRejectedValue(
            new ApiError("Room not found", 404, "ROOM_NOT_FOUND")
        );
        show();

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "That room isn't available. Check the code and try again."
        );
        expect(screen.getByRole("link", { name: "Back to Play" })).toHaveAttribute("href", "/play");
        expect(realtimeTicket).not.toHaveBeenCalled();
    });

    it("goes straight back in when you're already seated (a reload mid-game)", async () => {
        vi.mocked(getRoomSummary).mockResolvedValue({
            room: {
                code: "AB12CD",
                hostId: "u1",
                status: "playing",
                settings: {
                    maxPlayers: 4,
                    timeLimit: "10m",
                    turnSeconds: 30,
                    responseSeconds: 15,
                    teams: false,
                    setsToWin: 3,
                    cashToWin: 15,
                    visibility: "private",
                },
                seats: [],
                matchId: "m1",
            },
            summary: SUMMARY,
        });
        show();

        await openSocket();
        expect(screen.queryByRole("heading", { name: "Join this room?" })).not.toBeInTheDocument();
    });
});

describe("joining from inside the site", () => {
    it("skips the confirmation and never asks the Backend for the summary", async () => {
        allowDirectJoin("ab12cd");
        show();

        const socket = await openSocket();
        expect(socket.sent).toEqual([{ type: "room.join", code: "AB12CD" }]);
        expect(getRoomSummary).not.toHaveBeenCalled();
        expect(screen.queryByRole("button", { name: /Join room/ })).not.toBeInTheDocument();
    });

    it("shows the server's ROOM_UNAVAILABLE message with a way back to Play, and stops", async () => {
        allowDirectJoin("AB12CD");
        show();
        const socket = await openSocket();

        act(() => {
            socket.onmessage?.({
                data: JSON.stringify({
                    type: "error",
                    code: "ROOM_UNAVAILABLE",
                    message: "That room isn't available. Check the code and try again.",
                }),
            });
        });

        expect(await screen.findByRole("heading", { name: "Can't join this room" })).toBeVisible();
        expect(screen.getByRole("link", { name: "Back to Play" })).toHaveAttribute("href", "/play");
        expect(realtimeTicket).toHaveBeenCalledTimes(1);
    });

    it("sends you to log in and back here when the gateway closes with 4001", async () => {
        allowDirectJoin("AB12CD");
        show();
        const socket = await openSocket();

        act(() => socket.onclose?.({ code: 4001 }));

        await waitFor(() =>
            expect(router.replace).toHaveBeenCalledWith("/login?next=%2Froom%2FAB12CD")
        );
        expect(realtimeTicket).toHaveBeenCalledTimes(1);
    });
});
