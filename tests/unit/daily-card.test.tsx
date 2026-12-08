import { it, vi, expect, describe } from "vitest";
import type { DailyStatus } from "@/schemas/puzzles";
import { DailyCard } from "@/features/puzzles/daily-card";
import { render, screen, fireEvent } from "@testing-library/react";

const base: DailyStatus = {
    day: "2026-10-21",
    number: 1,
    resetsAt: "2026-10-22T00:00:00.000Z",
    puzzle: {
        id: "daily-2026-10-21",
        kind: "daily",
        title: "Today's deal",
        brief: "Find the winning line.",
        goal: { kind: "win" },
        hints: [],
    },
    attempts: { used: 0, max: 3 },
    solved: false,
    solvedAttempt: null,
    solvedMs: null,
    line: null,
    rewards: {
        attempts: [3000, 2000, 1000],
        speedBonus: 1000,
        fullSpeedSeconds: 30,
        noSpeedSeconds: 300,
    },
    streak: { current: 0, solvedToday: false, timeline: [] },
    coinsEarned: null,
    reward: null,
};

const card = (daily: DailyStatus, onStart = vi.fn()) =>
    render(
        <DailyCard
            daily={daily}
            busy={false}
            error={null}
            shared={null}
            onShare={vi.fn()}
            onStart={onStart}
        />
    );

describe("<DailyCard />", () => {
    it("shows the Coin prize for each attempt and starts for the first prize", () => {
        const onStart = vi.fn();
        card(base, onStart);
        expect(screen.getByRole("list", { name: "Coins for each attempt" })).toHaveTextContent(
            "3,000Try 1 · Up next2,000Try 21,000Try 3"
        );
        fireEvent.click(screen.getByRole("button", { name: /Start today's deal/ }));
        expect(onStart).toHaveBeenCalled();
    });

    it("celebrates a solve with the Coins earned and the share grid", () => {
        card({
            ...base,
            attempts: { used: 2, max: 3 },
            solved: true,
            solvedAttempt: 2,
            solvedMs: 61_000,
            line: ["bank", "rent"],
            coinsEarned: 3380,
            reward: {
                base: 2000,
                speed: 880,
                streak: 500,
                shield: true,
                streakDay: 2,
                coins: 3380,
            },
        });
        expect(screen.getByText("Deal closed")).toBeInTheDocument();
        expect(screen.getByText("+3,380")).toBeInTheDocument();
        expect(screen.getByText("+1 Shield")).toBeInTheDocument();
        expect(screen.getByText(/Cracked it on try 2 of 3/)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Try again/ })).toBeNull();
    });
});
