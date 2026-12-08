import { it, expect, describe } from "vitest";
import { Leaderboard } from "@/features/puzzles/daily-board";
import { render, screen, within } from "@testing-library/react";

const entry = (rank: number, name: string, you = false) => ({
    rank,
    name,
    image: null,
    attempts: 1,
    ms: 60_000 + rank,
    coins: 4000,
    you,
});

describe("<Leaderboard />", () => {
    it("shows the top 5, the total solvers, and your own place further down", () => {
        render(
            <Leaderboard
                board={{
                    day: "2026-10-22",
                    solvers: 12,
                    entries: [1, 2, 3, 4, 5].map((r) => entry(r, `Player ${r}`)),
                    me: { ...entry(12, "Felix", true), attempts: 3 },
                }}
            />
        );
        expect(screen.getByText("12 solvers")).toBeInTheDocument();
        const rows = within(screen.getByRole("list")).getAllByRole("listitem");
        expect(rows).toHaveLength(6);
        expect(rows.at(-1)).toHaveTextContent("12");
        expect(rows.at(-1)).toHaveTextContent("Felix");
        expect(rows.at(-1)).toHaveTextContent("3 tries");
    });
});
