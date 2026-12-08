import { describe, expect, it, vi } from "vitest";
import { RoomComms } from "@/features/game/room-comms";
import { render, screen, fireEvent, act } from "@testing-library/react";
import type { RoomConnection, RoomSnapshot } from "@/features/game/room-connection";

function fakeConnection(initial: Partial<RoomSnapshot> = {}) {
    let snapshot: RoomSnapshot = {
        status: "open",
        room: {
            code: "AB12CD",
            hostId: "u1",
            status: "lobby",
            settings: {
                maxPlayers: 4,
                timeLimit: "untilWin",
                turnSeconds: 60,
                responseSeconds: 25,
                teams: false,
                setsToWin: 3,
                cashToWin: 15,
                visibility: "private",
            },
            seats: [
                {
                    seat: 0,
                    kind: "human",
                    playerId: "u1",
                    name: "Ava",
                    image: null,
                    botLevel: null,
                    ready: true,
                },
            ],
            matchId: null,
            createdAt: Date.now(),
            version: 1,
        },
        game: null,
        log: [],
        error: null,
        errorCode: null,
        blocked: null,
        emotes: {},
        chat: [],
        voice: { enabled: false, muted: false, peers: [] },
        ...initial,
    };
    const listeners = new Set<() => void>();
    const connection = {
        subscribe: (listener: () => void) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        getSnapshot: () => snapshot,
        setYouId: vi.fn(),
        clearError: vi.fn(),
        sendChat: vi.fn((text: string) => {
            snapshot = {
                ...snapshot,
                chat: [
                    ...snapshot.chat,
                    {
                        id: `local:1`,
                        seat: 0,
                        playerId: "u1",
                        name: "Ava",
                        text,
                        at: new Date().toISOString(),
                    },
                ],
            };
            for (const listener of listeners) listener();
        }),
        joinVoice: vi.fn(),
        leaveVoice: vi.fn(),
        setVoiceMuted: vi.fn(),
    } as unknown as RoomConnection;
    return connection;
}

describe("RoomComms", () => {
    it("shows a sent message in the chat log", async () => {
        const connection = fakeConnection();
        render(<RoomComms connection={connection} youId="u1" />);

        fireEvent.change(screen.getByLabelText("Message the table"), {
            target: { value: "hello table" },
        });
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Send message" }));
        });

        expect(connection.sendChat).toHaveBeenCalledWith("hello table");
        expect(screen.getByText("hello table")).toBeInTheDocument();
        expect(screen.getByText("You")).toBeInTheDocument();
    });

    it("renders a visible chat toggle in compact mode", async () => {
        const connection = fakeConnection();
        render(<RoomComms connection={connection} youId="u1" compact />);
        const toggle = screen.getByRole("button", { name: "Open chat and voice" });
        expect(toggle).toBeInTheDocument();
        await act(async () => {
            fireEvent.click(toggle);
        });
        expect(screen.getByRole("dialog", { name: "Chat & voice" })).toBeInTheDocument();
        expect(screen.getByLabelText("Message the table")).toBeInTheDocument();
    });
});
