import { roomOptions } from "./room-fixtures";
import { Lobby } from "@/features/game/lobby";
import { it, vi, expect, describe } from "vitest";
import type { Room, RoomOptions } from "@/schemas/game";
import type { RoomConnection } from "@/features/game/room-connection";
import { render, screen, within, fireEvent } from "@testing-library/react";

const options: RoomOptions = { ...roomOptions, requireReady: false };

const seat = (n: number, playerId: string | null): Room["seats"][number] => ({
    seat: n,
    kind: playerId ? "human" : "bot",
    playerId,
    name: playerId ? `Player ${n}` : `Bot ${n}`,
    image: null,
    botLevel: playerId ? null : "normal",
    ready: !playerId,
});

function room(overrides: Partial<Room> = {}): Room {
    return {
        code: "AB12CD",
        hostId: "u0",
        status: "lobby",
        settings: {
            maxPlayers: 5,
            timeLimit: "untilWin",
            turnSeconds: 60,
            responseSeconds: 25,
            teams: false,
            setsToWin: 3,
            cashToWin: 15,
            visibility: "private",
        },
        seats: [seat(0, "u0"), seat(1, null)],
        matchId: null,
        ...overrides,
    };
}

function renderLobby(value: Room, youId = "u0") {
    const send = vi.fn();
    const snapshot = {
        status: "open" as const,
        room: value,
        game: null,
        log: [],
        error: null,
        errorCode: null,
        blocked: null,
        emotes: {},
        chat: [],
        voice: { enabled: false, muted: false, peers: [] },
    };
    const connection = {
        send,
        subscribe: () => () => undefined,
        getSnapshot: () => snapshot,
        sendChat: vi.fn(),
        joinVoice: vi.fn(),
        leaveVoice: vi.fn(),
        setVoiceMuted: vi.fn(),
        setYouId: vi.fn(),
        clearError: vi.fn(),
    } as unknown as RoomConnection;
    render(<Lobby room={value} youId={youId} options={options} connection={connection} />);
    return send;
}

describe("lobby invite", () => {
    it("opens a dialog with the QR code", () => {
        renderLobby(room());
        fireEvent.click(screen.getByRole("button", { name: "Show QR code" }));

        const dialog = screen.getByRole("dialog");
        expect(within(dialog).getByRole("heading", { name: "Scan to join" })).toBeInTheDocument();
        const qr = within(dialog).getByRole("img", {
            name: "QR code for the invite link to room AB12CD",
        });
        expect(qr.tagName.toLowerCase()).toBe("svg");
        expect(
            within(dialog).queryByRole("button", { name: "Copy invite link" })
        ).not.toBeInTheDocument();
    });
});

describe("lobby settings", () => {
    it("shows the room rules as read-only chips", () => {
        renderLobby(room());

        expect(screen.queryByRole("button", { name: "Edit settings" })).not.toBeInTheDocument();
        const rules = within(screen.getByRole("list", { name: "Room rules" }));
        expect(rules.getByText("3 sets + 15M wins")).toBeInTheDocument();
        expect(rules.getByText("Until win")).toBeInTheDocument();
        expect(rules.getByText("60s turns")).toBeInTheDocument();
        expect(rules.getByText("Private room")).toBeInTheDocument();
    });
});
