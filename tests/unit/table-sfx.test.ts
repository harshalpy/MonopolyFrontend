import { it, expect, describe } from "vitest";
import { tableSfxOf } from "@/features/game/table/table-sfx";
import type { GamePayload } from "@/features/game/game-types";

type BaseOver = Omit<Partial<GamePayload>, "view"> & {
    view?: Partial<GamePayload["view"]>;
};

const base = (over: BaseOver = {}): GamePayload => {
    const { view, ...rest } = over;
    return {
        type: "game.state",
        matchId: "m1",
        view: {
            seq: 2,
            you: { seat: 0, hand: [] },
            players: [],
            phase: "playing",
            turn: { seat: 0, playsUsed: 0, number: 1, playsLeft: 3 },
            prompts: [],
            pending: null,
            result: null,
            goals: { setsToWin: 3, cashToWin: 15 },
            deckCount: 40,
            ...view,
        },
        legal: [],
        events: [],
        seats: [],
        startedAt: 0,
        deadlines: { turnEndsAt: null, promptEndsAt: null, clockEndsAt: null },
        ...rest,
    } as GamePayload;
};

describe("tableSfxOf", () => {
    it("stays quiet on the first snapshot without a deal, and on stale seq", () => {
        const next = base({ events: [{ type: "card.banked", seat: 0 }] });
        expect(tableSfxOf(next, null)).toEqual([]);
        expect(tableSfxOf(next, base({ view: { seq: 3 } }))).toEqual([]);
    });

    it("plays a deal cascade when the opening hand is distributed", () => {
        const deal = base({
            events: [
                { type: "cards.drawn", seat: 0, count: 5, cardIds: ["a", "b", "c", "d", "e"] },
                { type: "cards.drawn", seat: 1, count: 5, cardIds: [] },
                { type: "cards.drawn", seat: 2, count: 5, cardIds: [] },
            ],
        });
        expect(tableSfxOf(deal, null)).toEqual(["deal"]);
        expect(tableSfxOf(deal, base({ matchId: "other", view: { seq: 1 } }))).toEqual(["deal"]);
    });

    it("plays a draw cue when you take cards mid-match", () => {
        const previous = base({ view: { seq: 1 } });
        expect(
            tableSfxOf(
                base({
                    events: [{ type: "cards.drawn", seat: 0, count: 2, cardIds: ["x", "y"] }],
                }),
                previous
            )
        ).toEqual(["draw"]);
        expect(
            tableSfxOf(
                base({
                    events: [{ type: "cards.drawn", seat: 1, count: 2, cardIds: [] }],
                }),
                previous
            )
        ).toEqual([]);
    });

    it("plays bank and lay only for your card moves", () => {
        const previous = base({ view: { seq: 1 } });
        expect(
            tableSfxOf(
                base({
                    events: [
                        { type: "card.banked", seat: 0 },
                        { type: "property.laid", seat: 1 },
                        { type: "bank.placed", seat: 0 },
                    ],
                }),
                previous
            )
        ).toEqual(["bank", "lay"]);
    });

    it("stays quiet when another seat plays", () => {
        const previous = base({ view: { seq: 1 } });
        expect(
            tableSfxOf(
                base({
                    events: [
                        { type: "action.played", seat: 1, cardId: "action-rent-a" },
                        { type: "card.banked", seat: 1 },
                        { type: "property.laid", seat: 2 },
                        { type: "turn.started", seat: 1 },
                    ],
                }),
                previous
            )
        ).toEqual([]);
    });

    it("beeps when your turn starts", () => {
        const previous = base({
            view: { seq: 1, turn: { seat: 1, playsUsed: 0, number: 1, playsLeft: 3 } },
        });
        expect(
            tableSfxOf(
                base({
                    view: { seq: 2, turn: { seat: 0, playsUsed: 0, number: 2, playsLeft: 3 } },
                    events: [{ type: "turn.started", seat: 0 }],
                }),
                previous
            )
        ).toEqual(["turn"]);
    });

    it("plays a card cue for your action, rent, and veto plays", () => {
        const previous = base({ view: { seq: 1 } });
        expect(
            tableSfxOf(
                base({
                    events: [
                        { type: "action.played", seat: 0, cardId: "action-veto-a" },
                        { type: "rent.charged", seat: 0, amount: 3 },
                        { type: "veto.played", seat: 0 },
                    ],
                }),
                previous
            )
        ).toEqual(["play"]);
    });
});
