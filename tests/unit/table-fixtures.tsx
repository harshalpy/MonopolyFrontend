import type { ReactNode } from "react";
import type { Catalogue } from "@/schemas/game";
import { render } from "@testing-library/react";
import { CatalogueProvider } from "@/features/game/catalogue-context";
import type { GamePayload, PublicPlayer } from "@/features/game/game-types";

const catalogue: Catalogue = {
    districts: [
        {
            id: "harbor-lane",
            name: "Harbor Lane",
            rent: [1, 3],
            value: 1,
            upgradable: true,
            color: "#8a6a4f",
            group: "Brown",
        },
        {
            id: "midnight-bay",
            name: "Midnight Bay",
            rent: [4, 8],
            value: 4,
            upgradable: true,
            color: "#1f2a44",
            group: "Blue",
        },
    ],
    cards: [
        { id: "money-3-a", type: "money", name: "Mynt note", value: 3, art: "money-3" },
        {
            id: "prop-harbor-lane-dockside-walk",
            type: "property",
            name: "Dockside Walk",
            value: 1,
            art: "prop-harbor-lane-dockside-walk",
            district: "harbor-lane",
        },
        {
            id: "prop-harbor-lane-lantern-pier",
            type: "property",
            name: "Lantern Pier",
            value: 1,
            art: "prop-harbor-lane-lantern-pier",
            district: "harbor-lane",
        },
        {
            id: "action-collect-dues-a",
            type: "action",
            name: "Collect Dues",
            value: 3,
            art: "action-collect-dues",
            action: "collectDues",
        },
        {
            id: "action-windfall-a",
            type: "action",
            name: "Windfall",
            value: 1,
            art: "action-windfall",
            action: "windfall",
        },
        {
            id: "action-storefront-a",
            type: "action",
            name: "Storefront",
            value: 3,
            art: "action-storefront",
            action: "storefront",
        },
        {
            id: "wild-harbor-lane-midnight-bay-a",
            type: "wild",
            name: "Twin Wild",
            value: 2,
            art: "wild-harbor-lane-midnight-bay",
            districts: ["harbor-lane", "midnight-bay"],
        },
    ],
};

export const wrap = (node: ReactNode) =>
    render(<CatalogueProvider catalogue={catalogue}>{node}</CatalogueProvider>);

export function player(seat: number, overrides: Partial<PublicPlayer> = {}): PublicPlayer {
    return {
        seat,
        playerId: `u${seat}`,
        isBot: seat > 0,
        team: null,
        handCount: 3,
        bank: [],
        sets: [],
        ...overrides,
    };
}

export function payload(
    overrides: Partial<GamePayload["view"]> = {},
    legal: GamePayload["legal"] = []
): GamePayload {
    return {
        type: "game.state",
        matchId: "m1",
        legal,
        events: [],
        startedAt: Date.now() - 60_000,
        deadlines: { turnEndsAt: null, promptEndsAt: null, clockEndsAt: null },
        seats: [0, 1, 2].map((seat) => ({
            seat,
            playerId: seat === 0 ? "u0" : null,
            name: ["Felix", "Ava (bot)", "Max (bot)"][seat] ?? "Seat",
            image: null,
            isBot: seat > 0,
            away: false,
            connected: true,
        })),
        view: {
            matchId: "m1",
            seq: 1,
            phase: "playing",
            you: { seat: 0, hand: ["money-3-a", "prop-harbor-lane-dockside-walk"] },
            players: [player(0), player(1), player(2)],
            deckCount: 80,
            discardTop: null,
            turn: { seat: 0, playsUsed: 0, number: 1, playsLeft: 3 },
            goals: { setsToWin: 3, cashToWin: 15 },
            pending: null,
            prompts: [],
            result: null,
            ...overrides,
        },
    };
}
