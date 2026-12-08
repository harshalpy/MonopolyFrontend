import { ApiError } from "@/lib/api/client";
import { it, vi, expect, describe } from "vitest";
import { RecentMatches } from "@/features/matches/recent-matches";
import type { MatchDetail, MatchSummary } from "@/schemas/matches";
import { MatchDetailScreen } from "@/features/matches/match-detail";
import { render, screen, within, fireEvent } from "@testing-library/react";
import { ordinal, coinNet, durationLabel, winReasonText } from "@/features/matches/match-format";

const api = vi.hoisted(() => ({
    listMatches: vi.fn(),
    getMatch: vi.fn(),
    getMatchEvents: vi.fn(),
}));
vi.mock("@/lib/api/matches", () => api);

const players = [
    {
        seat: 0,
        playerId: "u0",
        name: "Felix",
        isBot: false,
        team: null,
        won: false,
        place: 2,
        netWorth: 14,
        completeSets: 2,
    },
    {
        seat: 1,
        playerId: null,
        name: "Ava",
        isBot: true,
        team: null,
        won: true,
        place: 1,
        netWorth: 22,
        completeSets: 3,
    },
];

function summary(id: string, overrides: Partial<MatchSummary> = {}): MatchSummary {
    return {
        id,
        roomCode: "AB12CD",
        kind: "privateRoom",
        teams: false,
        winReason: "goal",
        startedAt: "2026-10-22T10:00:00.000Z",
        finishedAt: "2026-10-22T10:08:05.000Z",
        durationSeconds: 485,
        turns: 31,
        you: { seat: 0, won: false, place: 2 },
        coinTable: null,
        players,
        ...overrides,
    };
}

describe("match formatting", () => {
    it("reads places, durations, Coins, and how the match ended", () => {
        expect([1, 2, 3, 4, 11, 22].map(ordinal)).toEqual([
            "1st",
            "2nd",
            "3rd",
            "4th",
            "11th",
            "22nd",
        ]);
        expect(durationLabel(485)).toBe("8m 05s");
        expect(durationLabel(3720)).toBe("1h 02m");
        expect(coinNet(1500)).toBe("+1,500 Coins");
        expect(coinNet(-500)).toBe("−500 Coins");
        const settings = {
            timeLimit: null,
            turnSeconds: null,
            setsToWin: 3,
            cashToWin: 15,
            teams: false,
            visibility: "private" as const,
        };
        expect(winReasonText({ winReason: "goal", settings })).toBe(
            "Win goal reached: 3 sets and 15M banked"
        );
        expect(winReasonText({ winReason: "timeUp", settings })).toMatch(/Time's up/);
    });
});

describe("<RecentMatches />", () => {
    it("lists your matches and loads older ones", async () => {
        api.listMatches
            .mockResolvedValueOnce({ matches: [summary("m1")], nextBefore: "c1" })
            .mockResolvedValueOnce({
                matches: [
                    summary("m2", {
                        kind: "coinTable",
                        you: { seat: 0, won: true, place: 1 },
                        coinTable: { entry: 1000, net: 2000 },
                    }),
                ],
                nextBefore: null,
            });
        render(<RecentMatches />);

        const first = await screen.findByRole("link", { name: /2nd place/ });
        expect(first).toHaveAttribute("href", "/matches/m1");
        expect(first).toHaveTextContent("vs Ava");
        expect(first).toHaveTextContent("Private room · 8m 05s");

        fireEvent.click(screen.getByRole("button", { name: "Load more" }));
        const second = await screen.findByRole("link", { name: /Won/ });
        expect(second).toHaveTextContent("+2,000 Coins");
        expect(api.listMatches).toHaveBeenLastCalledWith({ limit: 10, before: "c1" });
        expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
    });

    it("says when there are no matches yet", async () => {
        api.listMatches.mockResolvedValueOnce({ matches: [], nextBefore: null });
        render(<RecentMatches />);
        expect(await screen.findByText(/No finished matches yet/)).toBeInTheDocument();
    });
});

describe("<MatchDetailScreen />", () => {
    it("shows the result, why it ended, and every seat's stats", async () => {
        const detail: MatchDetail = {
            ...summary("m1"),
            settings: {
                timeLimit: "untilWin",
                turnSeconds: 60,
                setsToWin: 3,
                cashToWin: 15,
                teams: false,
                visibility: "private",
            },
            players: players.map((p) => ({ ...p, bank: 5, steals: 1, vetoes: 0, collected: 9 })),
        };
        api.getMatch.mockResolvedValueOnce(detail);
        render(<MatchDetailScreen id="m1" withLog={false} />);

        expect(
            await screen.findByRole("heading", { name: "You finished 2nd" })
        ).toBeInTheDocument();
        expect(screen.getByText("Win goal reached: 3 sets and 15M banked")).toBeInTheDocument();
        const rows = screen.getAllByRole("row");
        expect(within(rows[1] ?? document.body).getByRole("rowheader")).toHaveTextContent("Ava");
        expect(within(rows[2] ?? document.body).getByRole("rowheader")).toHaveTextContent(
            "Felix(you)"
        );
        expect(rows[2]).toHaveTextContent("14M");
    });

    it("explains a match you can't see", async () => {
        api.getMatch.mockRejectedValueOnce(new ApiError("Match not found", 404, "NOT_FOUND"));
        render(<MatchDetailScreen id="m9" withLog={false} />);
        expect(await screen.findByText(/couldn't find that match/)).toBeInTheDocument();
    });
});
