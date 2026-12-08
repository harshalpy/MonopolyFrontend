import { it, expect, describe } from "vitest";
import { splitOpponents } from "@/features/game/table/table-screen";
import type { PublicPlayer, SeatView } from "@/features/game/game-types";

const player = (seat: number): PublicPlayer => ({
    seat,
    playerId: `p${seat}`,
    isBot: true,
    team: null,
    handCount: 3,
    bank: [],
    sets: [],
});

const view = (over: Partial<SeatView> & Pick<SeatView, "phase" | "turn">): SeatView =>
    ({
        seq: 1,
        you: { seat: 0, hand: [] },
        players: [player(0), player(1), player(2), player(3)],
        prompts: [],
        pending: null,
        result: null,
        goals: { setsToWin: 3, cashToWin: 15 },
        deckCount: 40,
        ...over,
    }) as SeatView;

describe("splitOpponents", () => {
    it("features the acting opponent while they play", () => {
        const { activeOpponent, sideOpponents } = splitOpponents(
            view({ phase: "playing", turn: { seat: 2, playsUsed: 1, number: 3, playsLeft: 2 } }),
            false
        );
        expect(activeOpponent?.seat).toBe(2);
        expect(sideOpponents.map((p) => p.seat)).toEqual([1, 3]);
    });

    it("keeps them featured while others answer (pending), so the rail stays text-only", () => {
        const { activeOpponent, sideOpponents } = splitOpponents(
            view({ phase: "pending", turn: { seat: 2, playsUsed: 1, number: 3, playsLeft: 2 } }),
            false
        );
        expect(activeOpponent?.seat).toBe(2);
        expect(sideOpponents.map((p) => p.seat)).toEqual([1, 3]);
    });

    it("puts every opponent in the rail on your turn", () => {
        const { activeOpponent, sideOpponents } = splitOpponents(
            view({ phase: "playing", turn: { seat: 0, playsUsed: 0, number: 4, playsLeft: 3 } }),
            true
        );
        expect(activeOpponent).toBeNull();
        expect(sideOpponents.map((p) => p.seat)).toEqual([1, 2, 3]);
    });
});
