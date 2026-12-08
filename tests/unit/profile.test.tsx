import { it, vi, expect, describe } from "vitest";
import { tierName } from "@/features/profile/medal";
import { progressSchema } from "@/schemas/progress";
import { MyProfile } from "@/features/profile/profile-screen";
import { districtName } from "@/features/profile/profile-parts";
import { render, screen, within, fireEvent } from "@testing-library/react";

const api = vi.hoisted(() => ({ claimMission: vi.fn(), setPins: vi.fn() }));
vi.mock("@/lib/auth-client", () => ({
    authClient: { useSession: () => ({ data: { user: { id: "u1" } }, isPending: false }) },
}));
vi.mock("@/features/account/wallet-store", () => ({ refreshWallet: vi.fn() }));
vi.mock("@/lib/api/matches", () => ({
    listMatches: () => Promise.resolve({ matches: [], nextBefore: null }),
}));
vi.mock("@/lib/api/coin-tables", () => ({
    getWallet: () => Promise.resolve({ coins: 4200, shields: 0 }),
}));
vi.mock("@/lib/api/progress", () => ({
    getStats: () =>
        Promise.resolve({
            matches: 12,
            wins: 4,
            currentStreak: 1,
            bestStreak: 2,
            setsCompleted: 9,
            bestNetWorth: 31,
            steals: 3,
            vetoes: 2,
            collected: 40,
            recent: [],
        }),
    getProfile: () =>
        Promise.resolve({
            player: { id: "u1", name: "Felix", image: null },
            level: 3,
            xp: 250,
            matches: 12,
            wins: 4,
            bestStreak: 2,
            biggestPot: 3000,
            favouriteDistrict: "harbor-lane",
            likes: 5,
            medals: [{ id: "tycoon", name: "Tycoon", tier: 1, group: "gameplay" }],
            achievementsEarned: 2,
            rank: {
                trophies: 450,
                floor: 400,
                tier: { id: "silver", name: "Silver", min: 400, coins: 1000 },
                next: { id: "gold", name: "Gold", min: 1000, coins: 2500 },
            },
        }),
    getProgress: () =>
        Promise.resolve({
            level: 3,
            xp: 250,
            floor: 220,
            next: 360,
            step: 140,
            maxLevel: 100,
            road: [
                { level: 4, coins: 100, milestone: false },
                { level: 5, coins: 1000, milestone: true },
            ],
            achievements: [
                {
                    id: "tycoon",
                    group: "gameplay",
                    name: "Tycoon",
                    description: "Win 10 matches",
                    value: 4,
                    tier: 1,
                    tiers: [1, 10, 50],
                    coins: [300, 1500, 6000],
                    hidden: false,
                },
                {
                    id: "high-roller",
                    group: "gameplay",
                    name: "Hidden achievement",
                    description: "Keep playing to discover it.",
                    value: 0,
                    tier: 0,
                    tiers: [1, 5, 25],
                    coins: [500, 2500, 10000],
                    hidden: true,
                },
            ],
            pinned: ["tycoon"],
            maxPins: 2,
            rank: {
                trophies: 450,
                floor: 400,
                tier: { id: "silver", name: "Silver", min: 400, coins: 1000 },
                next: { id: "gold", name: "Gold", min: 1000, coins: 2500 },
            },
        }),
    getMissions: () =>
        Promise.resolve({
            daily: [
                {
                    period: "2026-10-21",
                    slot: 0,
                    id: "win-1",
                    title: "Win a match",
                    progress: 1,
                    target: 1,
                    coins: 500,
                    completed: true,
                    claimed: false,
                },
                {
                    period: "2026-10-21",
                    slot: 1,
                    id: "rent-3",
                    title: "Charge rent 3 times",
                    progress: 1,
                    target: 3,
                    coins: 300,
                    completed: false,
                    claimed: false,
                },
            ],
            weekly: [],
            rerollAvailable: true,
            resetsAt: new Date(Date.now() + 3_600_000).toISOString(),
        }),
    claimMission: api.claimMission,
    rerollMission: vi.fn(),
    setPins: api.setPins,
}));

describe("progress schema", () => {
    it("reads maxPins, and turns pinning off when an older server leaves it out", () => {
        const progress = {
            level: 1,
            xp: 0,
            floor: 0,
            next: 100,
            step: 100,
            maxLevel: 100,
            road: [],
            achievements: [],
            pinned: [],
            rank: {
                trophies: 0,
                floor: 0,
                tier: { id: "bronze", name: "Bronze", min: 0, coins: 0 },
                next: null,
            },
        };
        expect(
            progressSchema.parse({ progress: { ...progress, maxPins: 5 } }).progress.maxPins
        ).toBe(5);
        expect(progressSchema.parse({ progress }).progress.maxPins).toBe(0);
    });
});

describe("profile helpers", () => {
    it("names districts and medal tiers", () => {
        expect(districtName("harbor-lane")).toBe("Harbor Lane");
        expect(tierName(0)).toBe("Locked");
        expect(tierName(3)).toBe("Gold");
    });
});

describe("<MyProfile />", () => {
    it("shows the level, stats, medals, missions, and achievements", async () => {
        api.claimMission.mockResolvedValue({
            coins: 500,
            missions: {
                daily: [],
                weekly: [],
                rerollAvailable: true,
                resetsAt: new Date(Date.now() + 3_600_000).toISOString(),
            },
        });
        render(<MyProfile />);

        expect(await screen.findByRole("heading", { level: 1, name: "Felix" })).toBeInTheDocument();
        expect(screen.getByText("30 / 140 XP")).toBeInTheDocument();
        expect(await screen.findByRole("heading", { name: "Your record" })).toBeInTheDocument();
        expect(screen.getByText("Rent collected")).toBeInTheDocument();
        const rank = screen.getByRole("region", { name: "Silver rank, 450 trophies" });
        expect(rank).toHaveTextContent("550 trophies to Gold");
        expect(rank).toHaveTextContent("+2,500 Coins");
        expect(screen.getByTitle("Silver rank · 450 trophies")).toBeInTheDocument();
        expect(screen.getByText("Harbor Lane")).toBeInTheDocument();
        expect(
            within(screen.getByRole("list", { name: "Pinned medals" })).getByText("Tycoon")
        ).toBeInTheDocument();
        expect(screen.getByText("Hidden achievement")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Unpin Tycoon" })).toHaveAttribute(
            "aria-pressed",
            "true"
        );
        expect(screen.getByText(/Pin up to 2 to your profile/)).toHaveTextContent("(1/2)");

        fireEvent.click(await screen.findByRole("button", { name: "Claim" }));
        expect(api.claimMission).toHaveBeenCalledWith("2026-10-21", 0);
        expect(
            screen.getByRole("button", { name: /Swap "Charge rent 3 times"/ })
        ).toBeInTheDocument();
    });
});
