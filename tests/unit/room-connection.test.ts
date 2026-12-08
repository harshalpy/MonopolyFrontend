import type * as RoomsApi from "@/lib/api/rooms";
import { realtimeTicket } from "@/lib/api/rooms";
import { RoomConnection } from "@/features/game/room-connection";
import { it, vi, expect, describe, afterEach, beforeEach } from "vitest";

vi.mock("@/lib/api/rooms", async (importOriginal) => ({
    ...(await importOriginal<typeof RoomsApi>()),
    realtimeTicket: vi.fn(),
}));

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
    open() {
        this.readyState = FakeSocket.OPEN;
        this.onopen?.();
    }
    receive(message: object) {
        this.onmessage?.({ data: JSON.stringify(message) });
    }
    serverClose(code: number) {
        this.readyState = 3;
        this.onclose?.({ code });
    }
}

async function connected() {
    const connection = new RoomConnection("AB12CD");
    await connection.connect();
    const socket = FakeSocket.last;
    if (!socket) throw new Error("no socket");
    socket.open();
    return { connection, socket };
}

beforeEach(() => {
    FakeSocket.last = null;
    vi.stubGlobal("WebSocket", FakeSocket);
    vi.mocked(realtimeTicket).mockReset().mockResolvedValue("ws://test/ws?ticket=t");
});

describe("RoomConnection protocol", () => {
    it("sends ready and emote messages once open, and drops emotes made offline", async () => {
        const connection = new RoomConnection("AB12CD");
        connection.send({ type: "game.emote", emote: "gg" });
        connection.send({ type: "room.ready", ready: true });
        await connection.connect();
        FakeSocket.last?.open();

        expect(FakeSocket.last?.sent).toEqual([
            { type: "room.join", code: "AB12CD" },
            { type: "room.ready", ready: true },
        ]);
        connection.send({ type: "game.emote", emote: "nice" });
        expect(FakeSocket.last?.sent.at(-1)).toEqual({ type: "game.emote", emote: "nice" });
    });

    it("keeps each seat's latest emote, with a new key every time", async () => {
        const { connection, socket } = await connected();
        socket.receive({ type: "game.emote", seat: 2, emote: "wow" });
        const first = connection.getSnapshot().emotes[2];
        socket.receive({ type: "game.emote", seat: 2, emote: "wow" });
        const second = connection.getSnapshot().emotes[2];

        expect(first?.emote).toBe("wow");
        expect(second?.key).not.toBe(first?.key);
    });

    it("leaves the room for good when the host kicks you", async () => {
        const { connection, socket } = await connected();
        socket.receive({ type: "room.kicked", code: "AB12CD" });

        expect(connection.getSnapshot()).toMatchObject({
            blocked: "ROOM_KICKED",
            status: "closed",
        });
    });

    it("keeps the error code so the lobby can react to it", async () => {
        const { connection, socket } = await connected();
        socket.receive({
            type: "error",
            code: "PLAYERS_NOT_READY",
            message: "Waiting for Rosa to get ready",
        });

        expect(connection.getSnapshot()).toMatchObject({
            error: "Waiting for Rosa to get ready",
            errorCode: "PLAYERS_NOT_READY",
            blocked: null,
        });
        connection.clearError();
        expect(connection.getSnapshot().errorCode).toBeNull();
    });

    it("treats ROOM_KICKED on rejoin as a block", async () => {
        const { connection, socket } = await connected();
        socket.receive({ type: "error", code: "ROOM_KICKED", message: "The host removed you" });

        expect(connection.getSnapshot().blocked).toBe("ROOM_KICKED");
    });

    it("sends chat and replaces the optimistic bubble when the server echoes", async () => {
        const { connection, socket } = await connected();
        socket.receive({ type: "room.state", room: lobbyRoom() });
        connection.setYouId("u1");
        connection.sendChat("  hello table  ");

        expect(socket.sent.at(-1)).toEqual({ type: "chat.send", text: "hello table" });
        expect(connection.getSnapshot().chat).toEqual([
            expect.objectContaining({
                id: expect.stringMatching(/^local:/),
                playerId: "u1",
                name: "Ava",
                text: "hello table",
            }),
        ]);

        socket.receive({
            type: "chat.message",
            seat: 0,
            playerId: "u1",
            name: "Ava",
            text: "hello table",
            at: "2026-10-27T05:00:00.000Z",
        });
        expect(connection.getSnapshot().chat).toEqual([
            expect.objectContaining({
                playerId: "u1",
                text: "hello table",
                at: "2026-10-27T05:00:00.000Z",
            }),
        ]);
        expect(connection.getSnapshot().chat[0]?.id.startsWith("local:")).toBe(false);
    });

    it("loads chat.history from the server on rejoin", async () => {
        const { connection, socket } = await connected();
        socket.receive({
            type: "chat.history",
            messages: [
                {
                    id: "m1",
                    seat: 0,
                    playerId: "u1",
                    name: "Ava",
                    text: "saved",
                    at: "2026-10-27T05:00:00.000Z",
                },
            ],
        });
        expect(connection.getSnapshot().chat).toEqual([
            expect.objectContaining({ id: "m1", text: "saved" }),
        ]);
    });

    it("shows an optimistic bubble immediately even before the room seats hydrate", async () => {
        const { connection, socket } = await connected();
        connection.setYouId("u1");
        connection.sendChat("ping");
        expect(connection.getSnapshot().chat).toEqual([
            expect.objectContaining({ id: expect.stringMatching(/^local:/), text: "ping" }),
        ]);
        socket.receive({
            type: "chat.message",
            id: "server-1",
            seat: 0,
            playerId: "u1",
            name: "Ava",
            text: "ping",
            at: "2026-10-27T05:00:00.000Z",
        });
        expect(connection.getSnapshot().chat).toEqual([
            expect.objectContaining({ id: "server-1", text: "ping" }),
        ]);
    });
});

const UNAVAILABLE = "That room isn't available. Check the code and try again.";

describe("RoomConnection join refusals and close codes", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("stops for good on ROOM_UNAVAILABLE and keeps the server's message", async () => {
        vi.useFakeTimers();
        const { connection, socket } = await connected();
        socket.receive({ type: "error", code: "ROOM_UNAVAILABLE", message: UNAVAILABLE });
        socket.serverClose(1000);
        await vi.advanceTimersByTimeAsync(60_000);

        expect(connection.getSnapshot()).toMatchObject({
            blocked: "ROOM_UNAVAILABLE",
            error: UNAVAILABLE,
            status: "closed",
        });
        expect(realtimeTicket).toHaveBeenCalledTimes(1);
    });

    it("treats RATE_LIMITED before joining as a refusal, but not once seated", async () => {
        const first = await connected();
        first.socket.receive({ type: "error", code: "RATE_LIMITED", message: "Slow down" });
        expect(first.connection.getSnapshot().blocked).toBe("ROOM_UNAVAILABLE");

        const second = await connected();
        second.socket.receive({ type: "room.state", room: lobbyRoom() });
        second.socket.receive({ type: "error", code: "RATE_LIMITED", message: "Emote cooldown" });
        expect(second.connection.getSnapshot()).toMatchObject({
            blocked: null,
            error: "Emote cooldown",
            errorCode: "RATE_LIMITED",
        });
    });

    it("doesn't reconnect after close code 4001 (signed out)", async () => {
        vi.useFakeTimers();
        const { connection, socket } = await connected();
        socket.serverClose(4001);
        await vi.advanceTimersByTimeAsync(60_000);

        expect(connection.getSnapshot()).toMatchObject({ blocked: "SIGNED_OUT", status: "closed" });
        expect(realtimeTicket).toHaveBeenCalledTimes(1);
    });

    it("says slow down on 1008 and reconnects with a longer wait each time", async () => {
        vi.useFakeTimers();
        vi.spyOn(Math, "random").mockReturnValue(0.5);
        const { connection, socket } = await connected();

        socket.serverClose(1008);
        expect(connection.getSnapshot()).toMatchObject({
            status: "reconnecting",
            errorCode: "SLOW_DOWN",
            error: expect.stringMatching(/^Slow down/),
        });
        await vi.advanceTimersByTimeAsync(1_999);
        expect(realtimeTicket).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(1);
        expect(realtimeTicket).toHaveBeenCalledTimes(2);

        FakeSocket.last?.open();
        expect(connection.getSnapshot().error).toBeNull();
        FakeSocket.last?.serverClose(1008);
        await vi.advanceTimersByTimeAsync(3_999);
        expect(realtimeTicket).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(1);
        expect(realtimeTicket).toHaveBeenCalledTimes(3);
    });

    it("reconnects quickly after an ordinary drop", async () => {
        vi.useFakeTimers();
        vi.spyOn(Math, "random").mockReturnValue(0.5);
        const { connection, socket } = await connected();
        socket.serverClose(1006);

        expect(connection.getSnapshot()).toMatchObject({ status: "reconnecting", error: null });
        await vi.advanceTimersByTimeAsync(1_000);
        expect(realtimeTicket).toHaveBeenCalledTimes(2);
    });
});

function lobbyRoom() {
    return {
        code: "AB12CD",
        hostId: "u1",
        status: "lobby",
        settings: {
            maxPlayers: 4,
            timeLimit: "10m",
            turnSeconds: 30,
            responseSeconds: 15,
            teams: false,
        },
        seats: [
            { seat: 0, kind: "human", playerId: "u1", name: "Ava", image: null, botLevel: null },
        ],
        matchId: null,
    };
}
