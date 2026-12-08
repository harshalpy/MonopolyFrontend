import type { Room } from "@/schemas/game";
import { roomOptions } from "./room-fixtures";
import { it, vi, expect, describe } from "vitest";
import { TeamSeats } from "@/features/game/team-seats";
import type { RoomConnection } from "@/features/game/room-connection";
import { render, screen, within, fireEvent } from "@testing-library/react";

const bot = (seat: number, name: string, team: 0 | 1): Room["seats"][number] => ({
    seat,
    kind: "bot",
    playerId: null,
    name,
    image: null,
    botLevel: "normal",
    team,
    ready: true,
});

const room: Room = {
    code: "AB12CD",
    hostId: "u0",
    status: "lobby",
    settings: {
        maxPlayers: 4,
        timeLimit: "10m",
        turnSeconds: 60,
        responseSeconds: 25,
        teams: true,
        setsToWin: 3,
        cashToWin: 15,
        visibility: "private",
    },
    seats: [
        {
            seat: 0,
            kind: "human",
            playerId: "u0",
            name: "Felix",
            image: null,
            botLevel: null,
            team: 0,
            ready: false,
        },
        bot(1, "Ava", 1),
        bot(2, "Max", 0),
    ],
    matchId: null,
};

describe("<TeamSeats />", () => {
    it("shows who is on each team", () => {
        render(
            <TeamSeats
                room={room}
                youId="u0"
                isHost={false}
                options={roomOptions}
                connection={{ send: vi.fn() } as unknown as RoomConnection}
            />
        );
        const a = within(screen.getByRole("region", { name: "Team A" }));
        const b = within(screen.getByRole("region", { name: "Team B" }));
        expect(a.getByText("Felix")).toBeInTheDocument();
        expect(a.getByText("Max")).toBeInTheDocument();
        expect(a.getByText("Your team")).toBeInTheDocument();
        expect(b.getByText("Ava")).toBeInTheDocument();
        expect(b.getByText("Open seat")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /other team/ })).not.toBeInTheDocument();
    });

    it("lets the host move a player to a team with room, or swap when it's full", () => {
        const send = vi.fn();
        const connection = { send } as unknown as RoomConnection;
        const { rerender } = render(
            <TeamSeats
                room={room}
                youId="u0"
                isHost
                options={roomOptions}
                connection={connection}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: "Move Max to the other team" }));
        expect(send).toHaveBeenLastCalledWith({ type: "room.moveSeat", seat: 2, team: 1 });

        const full = { ...room, seats: [...room.seats, bot(3, "Rio", 1)] };
        rerender(
            <TeamSeats
                room={full}
                youId="u0"
                isHost
                options={roomOptions}
                connection={connection}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: "Move Max to the other team" }));
        expect(screen.getByRole("status")).toHaveTextContent("Pick who swaps places with Max");
        const b = within(screen.getByRole("region", { name: "Team B" }));
        fireEvent.click(b.getAllByRole("button", { name: "Swap" })[1] as HTMLElement);
        expect(send).toHaveBeenLastCalledWith({
            type: "room.moveSeat",
            seat: 2,
            team: 1,
            swapWith: 3,
        });
    });
});
