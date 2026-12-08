import type { Room, RoomOptions } from "@/schemas/game";

export const FIXTURE_ROOM_CODE = "PLAY42";
export const FIXTURE_YOU_ID = "dev-player-0";

export const FIXTURE_OPTIONS: RoomOptions = {
    timeLimits: { options: ["10m", "15m", "untilWin"], default: "untilWin" },
    turnTimerSeconds: { options: [30, 60, 90, null], default: 60 },
    responseSeconds: { options: [25, 40], default: 25 },
    playerCounts: { min: 2, max: 5 },
    setsToWin: { options: [2, 3, 4], default: 3 },
    cashToWin: { options: [10, 15, 20], default: 15 },
    botLevels: { options: ["easy", "normal", "shark"], default: "normal" },
    requireReady: true,
    emotes: { options: ["gg", "nice", "oops", "wow", "thinking", "laugh"], cooldownMs: 3000 },
};

type Seat = Room["seats"][number];

const SEATS: Omit<Seat, "seat">[] = [
    {
        kind: "human",
        playerId: FIXTURE_YOU_ID,
        name: "Felix Harrington",
        image: null,
        botLevel: null,
        ready: true,
    },
    {
        kind: "bot",
        playerId: null,
        name: "Ava",
        image: "/bots/ava.jpg",
        botLevel: "normal",
        ready: true,
    },
    {
        kind: "human",
        playerId: "dev-player-2",
        name: "Maximilian Featherstonehaugh",
        image: null,
        botLevel: null,
        ready: false,
    },
    {
        kind: "bot",
        playerId: null,
        name: "Rio",
        image: "/bots/rio.jpg",
        botLevel: "shark",
        ready: true,
    },
    {
        kind: "human",
        playerId: "dev-player-4",
        name: "Juno Okonkwo-Lindqvist",
        image: null,
        botLevel: null,
        ready: true,
    },
];

export function fixtureRoom(players: number): Room {
    return {
        code: FIXTURE_ROOM_CODE,
        hostId: FIXTURE_YOU_ID,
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
        seats: SEATS.slice(0, players).map((seat, index) => ({ ...seat, seat: index })),
        matchId: null,
    };
}
