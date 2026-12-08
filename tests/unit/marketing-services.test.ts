import { getRoomDefaults } from "@/services/game";
// @vitest-environment node
import { it, vi, expect, describe } from "vitest";
import { getCoinTables } from "@/services/coin-tables";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const json = (body: unknown) =>
    new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

const roomOptions = {
    timeLimits: { options: ["10m", "15m", "untilWin"], default: "untilWin" },
    turnTimerSeconds: { options: [30, 60, null], default: 60 },
    responseSeconds: { options: [25, 40], default: 25 },
    playerCounts: { min: 2, max: 5 },
    setsToWin: { options: [2, 3, 4], default: 3 },
    cashToWin: { options: [10, 15, 20], default: 15 },
    botLevels: { options: ["easy", "normal", "shark"], default: "normal" },
};

describe("cached marketing services", () => {
    it("reads the default win goal and quickest match from rooms/options", async () => {
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(json(roomOptions));
        vi.stubGlobal("fetch", fetchMock);

        await expect(getRoomDefaults()).resolves.toEqual({
            goal: { setsToWin: 3, cashToWin: 15 },
            quickestMinutes: 10,
        });
        expect(String(fetchMock.mock.calls[0]?.[0])).toMatch(/\/api\/v1\/rooms\/options$/);
    });

    it("reads Coin tables", async () => {
        const body = { enabled: true, tiers: [], formats: [] };
        vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(json(body)));

        await expect(getCoinTables()).resolves.toEqual(body);
    });

    it("falls back to null when the Backend is down", async () => {
        vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new TypeError("refused")));

        await expect(getRoomDefaults()).resolves.toBeNull();
        await expect(getCoinTables()).resolves.toBeNull();
    });
});
