import { it, expect, describe } from "vitest";
import type { CoinTables } from "@/schemas/game";
import {
    listText,
    sampleWin,
    goalInvite,
    winSentence,
    matchLength,
    winHeadline,
    coinFormatLabels,
    teamsFormatLabel,
} from "@/features/landing/marketing-copy";

const tables: CoinTables = {
    enabled: true,
    tiers: [
        { id: "bronze", name: "Bronze", entry: 1000 },
        { id: "silver", name: "Silver", entry: 2000 },
    ],
    formats: [
        { id: "3x", label: "3x", players: 3, teams: false, timeLimit: "10m" },
        { id: "4x", label: "4x", players: 4, teams: false, timeLimit: "15m" },
        { id: "4x-teams", label: "4x Teams", players: 4, teams: true, timeLimit: "15m" },
        { id: "5x", label: "5x", players: 5, teams: false, timeLimit: "15m" },
    ],
};

const defaults = { goal: { setsToWin: 3, cashToWin: 15 }, quickestMinutes: 10 };

describe("marketing copy from the feature APIs", () => {
    it("words the win goal from rooms/options", () => {
        expect(winHeadline(defaults)).toBe("Three sets and 15M wins.");
        expect(winSentence({ ...defaults, goal: { setsToWin: 4, cashToWin: 20 } })).toBe(
            "Four full sets and 20M in the bank wins."
        );
        expect(goalInvite(defaults)).toBe("Build three sets and bank 15M to win.");
        expect(matchLength(defaults)).toBe("10-minute matches");
    });

    it("never invents a number while the Backend is down", () => {
        for (const line of [winHeadline(null), winSentence(null), goalInvite(null)]) {
            expect(line).not.toMatch(/\d/);
        }
        expect(matchLength(null)).toBe("Quick matches");
    });

    it("lists the live Coin table sizes", () => {
        expect(listText(coinFormatLabels(tables))).toBe("3x, 4x and 5x");
        expect(teamsFormatLabel(tables)).toBe("4x");
        expect(sampleWin(tables)).toEqual({ coins: 6000, label: "Silver 4x table won" });
    });

    it("hides Coin table copy when tables are off or unknown", () => {
        expect(coinFormatLabels({ ...tables, enabled: false })).toEqual([]);
        expect(coinFormatLabels(null)).toEqual([]);
        expect(teamsFormatLabel(null)).toBeNull();
        expect(sampleWin(null)).toBeNull();
    });
});
