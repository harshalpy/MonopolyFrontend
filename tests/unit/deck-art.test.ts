import { it, vi, expect, describe, beforeEach } from "vitest";

const preload = vi.fn();
vi.mock("react-dom", () => ({ preload: (...args: unknown[]) => preload(...args) }));

describe("preloadDeckArts", () => {
    beforeEach(() => {
        preload.mockClear();
        vi.resetModules();
    });

    it("preloads each art once via react-dom", async () => {
        const { preloadDeckArts, deckArt } = await import("@/lib/deck-art");
        preloadDeckArts(["money-3", "money-3", "action-veto"]);
        expect(preload).toHaveBeenCalledTimes(2);
        expect(preload).toHaveBeenCalledWith(deckArt("money-3"), { as: "image" });
        expect(preload).toHaveBeenCalledWith(deckArt("action-veto"), { as: "image" });
        preloadDeckArts(["money-3"]);
        expect(preload).toHaveBeenCalledTimes(2);
    });
});
