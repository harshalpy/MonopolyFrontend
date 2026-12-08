import { roomOptions } from "./room-fixtures";
import { Lobby } from "@/features/game/lobby";
import { it, vi, expect, describe } from "vitest";
import type { Room, RoomOptions } from "@/schemas/game";
import type { RoomConnection } from "@/features/game/room-connection";
import { render, screen, within, fireEvent } from "@testing-library/react";
import { joinNames, notReady, startBlocker } from "@/features/game/lobby-rules";

type Seat = Room["seats"][number];

const person = (seat: number, ready = false): Seat => ({
    seat,
    kind: "human",
    playerId: `u${seat}`,
    name: ["Felix", "Rosa", "Kai", "Max"][seat] ?? `P${seat}`,
    image: null,
    botLevel: null,
    ready,
});
const bot = (seat: number): Seat => ({
    seat,
    kind: "bot",
    playerId: null,
    name: `Bot ${seat}`,
    image: null,
    botLevel: "normal",
    ready: true,
});

function room(seats: Seat[], overrides: Partial<Room> = {}): Room {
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
        seats,
        matchId: null,
        ...overrides,
    };
}

function renderLobby(value: Room, youId: string, options: RoomOptions = roomOptions) {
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

describe("lobby rules", () => {
    it("names who the host is waiting on, never the host or bots", () => {
        const value = room([person(0), person(1), person(2, true), bot(3)]);
        expect(notReady(value, roomOptions)).toEqual(["Rosa"]);
        expect(notReady(value, { ...roomOptions, requireReady: false })).toEqual([]);
        expect(joinNames(["Rosa", "Kai", "Max"])).toBe("Rosa, Kai and Max");
    });

    it("explains why the host can't start, in order of what to fix", () => {
        expect(startBlocker(room([person(0)]), roomOptions)).toBe("Add 1 more player to start.");
        expect(startBlocker(room([person(0), person(1, true)]), roomOptions)).toBeNull();
        expect(startBlocker(room([person(0), person(1), person(2)]), roomOptions)).toBe(
            "Waiting for Rosa and Kai to get ready."
        );
        expect(startBlocker(room([person(0), person(1, true), bot(2)]), roomOptions)).toBeNull();
    });
});

describe("lobby ready checks", () => {
    it("lets a guest say they're ready and shows ready badges", () => {
        const send = renderLobby(room([person(0), person(1), person(2, true)]), "u1");

        const kai = within(screen.getByText("Kai").closest("li") ?? document.body);
        expect(kai.getByText("Ready")).toBeInTheDocument();
        const rosa = within(screen.getByText("Rosa").closest("li") ?? document.body);
        expect(rosa.queryByText("Ready")).not.toBeInTheDocument();
        expect(rosa.queryByText("Not ready")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "I'm ready" }));
        expect(send).toHaveBeenCalledWith({ type: "room.ready", ready: true });
    });

    it("lets a ready guest take it back", () => {
        const send = renderLobby(room([person(0), person(1, true), bot(2)]), "u1");

        const toggle = screen.getByRole("button", { name: "You're ready" });
        expect(toggle).toHaveAttribute("aria-pressed", "true");
        fireEvent.click(toggle);
        expect(send).toHaveBeenCalledWith({ type: "room.ready", ready: false });
    });

    it("holds the host's Start until everyone is ready, naming who", () => {
        renderLobby(room([person(0), person(1), person(2)]), "u0");

        expect(screen.getByRole("button", { name: "Start match" })).toBeDisabled();
        expect(screen.getByText("Waiting for Rosa and Kai to get ready.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "I'm ready" })).not.toBeInTheDocument();
    });

    it("skips ready badges when the room doesn't ask for them", () => {
        renderLobby(room([person(0), person(1), bot(2)]), "u1", {
            ...roomOptions,
            requireReady: false,
        });

        expect(screen.queryByText("Not ready")).not.toBeInTheDocument();
        expect(screen.getByText("Waiting for the host to start the match…")).toBeInTheDocument();
    });
});
