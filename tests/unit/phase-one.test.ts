import { it, expect, describe } from "vitest";
import type { DailyStatus } from "@/schemas/puzzles";
import { rungsOf } from "@/features/puzzles/daily-card";
import { threatOf } from "@/features/game/table/table-utils";
import type { GamePayload } from "@/features/game/game-types";
import { firstNewCard } from "@/features/game/table/card-hint";
import { sameIntent, guidesCard } from "@/features/game/table/guide";
import { goalText, formatMs, shareText } from "@/features/puzzles/puzzle-text";

const values: Record<string, { value: number; type: string }> = {
    m5: { value: 5, type: "money" },
    m3: { value: 3, type: "money" },
    p1: { value: 1, type: "property" },
    p2: { value: 1, type: "property" },
};
const lookup = { card: (id: string) => values[id], setSize: () => 2 };
const fullSet = (district: string) => ({
    id: district,
    district,
    cards: [
        { cardId: "p1", asDistrict: district },
        { cardId: "p2", asDistrict: district },
    ],
    storefront: null,
    skyscraper: null,
});

describe("threatOf", () => {
    const goals = { setsToWin: 3, cashToWin: 10 };

    it("reports each goal as a share", () => {
        const threat = threatOf(lookup, { sets: [fullSet("a")], bank: ["m5"] }, goals);
        expect(threat).toEqual({ sets: 1 / 3, cash: 0.5, oneAway: false });
    });

    it("raises the alarm one set and under 3M away", () => {
        const sets = [fullSet("a"), fullSet("b")];
        expect(threatOf(lookup, { sets, bank: ["m5", "m3"] }, goals).oneAway).toBe(true);
        expect(threatOf(lookup, { sets, bank: ["m5"] }, goals).oneAway).toBe(false);
    });
});

describe("firstNewCard", () => {
    const legal = [
        { kind: "bank", cardId: "x" },
        { kind: "action", cardId: "veto-1", action: "veto" },
    ] as unknown as GamePayload["legal"];
    const artOf = (id: string) => (id === "veto-1" ? "action-veto" : undefined);

    it("finds the first playable card you have not seen", () => {
        expect(firstNewCard(legal, artOf, new Set())?.art).toBe("action-veto");
        expect(firstNewCard(legal, artOf, new Set(["action-veto"]))).toBeNull();
    });
});

describe("puzzle text", () => {
    const daily: DailyStatus = {
        day: "2026-10-21",
        number: 1,
        resetsAt: "2026-10-22T00:00:00.000Z",
        puzzle: {} as DailyStatus["puzzle"],
        attempts: { used: 2, max: 3 },
        solved: true,
        solvedAttempt: 2,
        solvedMs: 75_000,
        line: ["lay", "rent"],
        rewards: {
            attempts: [3000, 2000, 1000],
            speedBonus: 1000,
            fullSpeedSeconds: 30,
            noSpeedSeconds: 300,
        },
        streak: { current: 4, solvedToday: true, timeline: [] },
        coinsEarned: 3760,
        reward: { base: 2000, speed: 760, streak: 1000, shield: false, streakDay: 4, coins: 3760 },
    };

    it("builds a four-line share card: the deal, how it went, tries and time, the line", () => {
        expect(shareText(daily).split("\n")).toEqual([
            "🃏 DEAL EMPIRE · Daily Deal #1",
            "💪 Cracked it on try 2 of 3",
            "🟥🟩⬜  ⏱️ 1:15",
            "🏠 Lay ➜ 🧾 Rent",
        ]);
        expect(shareText({ ...daily, solvedAttempt: 3 }).split("\n")[1]).toBe(
            "😅 Clutch! Cracked it on the final try"
        );
        expect(shareText({ ...daily, solvedAttempt: 1 }).split("\n")[1]).toBe("🎯 First-try deal!");
        const missed = {
            ...daily,
            solved: false,
            solvedAttempt: null,
            attempts: { used: 3, max: 3 },
        };
        expect(shareText(missed).split("\n")).toEqual([
            "🃏 DEAL EMPIRE · Daily Deal #1",
            "💀 The deal won today. Out of tries!",
            "🟥🟥🟥",
        ]);
    });

    it("formats goals and times", () => {
        expect(goalText({ kind: "collect", amount: 6 })).toBe("Collect 6M this turn");
        expect(formatMs(75_000)).toBe("1m 15s");
        expect(formatMs(9_400)).toBe("9s");
    });

    it("marks each attempt's Coin prize as won, missed, next, or locked", () => {
        expect(rungsOf(daily)).toEqual(["missed", "won", "locked"]);
        expect(
            rungsOf({ ...daily, solved: false, solvedAttempt: null, attempts: { used: 1, max: 3 } })
        ).toEqual(["missed", "next", "locked"]);
        expect(
            rungsOf({ ...daily, solved: false, solvedAttempt: null, attempts: { used: 0, max: 3 } })
        ).toEqual(["next", "locked", "locked"]);
    });
});

describe("tutorial guide", () => {
    it("matches the guided move whatever the field order or empty extras", () => {
        const guided = { kind: "rent", cardId: "r", district: "midnight-bay", surgeCardIds: [] };
        const legal = { district: "midnight-bay", cardId: "r", kind: "rent" };
        expect(sameIntent(guided as never, legal as never)).toBe(true);
        expect(sameIntent(guided as never, { ...legal, targetSeat: 1 } as never)).toBe(false);
        const guide = { intent: legal as never, say: "", step: 1, steps: 1 };
        expect(guidesCard(guide, "r")).toBe(true);
        expect(guidesCard(null, "r")).toBe(false);
    });
});
