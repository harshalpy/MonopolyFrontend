import { Results } from "@/features/game/results";
import { it, vi, expect, describe } from "vitest";
import type { SeatInfo } from "@/features/game/game-types";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

const api = vi.hoisted(() => ({
    getLikes: vi.fn(),
    likePlayer: vi.fn(),
}));
vi.mock("@/lib/auth-client", () => ({
    authClient: { useSession: () => ({ data: { user: { id: "u0" } }, isPending: false }) },
}));
vi.mock("@/lib/api/progress", () => api);

const seat = (n: number, name: string, playerId: string | null): SeatInfo => ({
    seat: n,
    playerId,
    name,
    image: null,
    isBot: playerId === null,
    away: false,
    connected: true,
});

describe("liking players on the results screen", () => {
    it("offers a like for other people, not bots or yourself", async () => {
        api.getLikes.mockResolvedValue({ given: [], remaining: 5 });
        api.likePlayer.mockResolvedValue({ given: ["u1"], remaining: 4 });
        render(
            <Results
                result={{
                    winnerSeats: [1],
                    reason: "goal",
                    standings: [
                        { seat: 1, netWorth: 40, completeSets: 3, bank: 18 },
                        { seat: 0, netWorth: 12, completeSets: 1, bank: 6 },
                        { seat: 2, netWorth: 8, completeSets: 0, bank: 2 },
                    ],
                }}
                players={[]}
                seats={[seat(0, "Felix", "u0"), seat(1, "Juno", "u1"), seat(2, "Max (bot)", null)]}
                goals={{ setsToWin: 3, cashToWin: 15 }}
                youSeat={0}
                isHost
                onPlayAgain={vi.fn()}
            />
        );
        const like = await screen.findByRole("button", { name: "Like Juno" });
        expect(screen.queryByRole("button", { name: /Like Felix/ })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Like Max/ })).not.toBeInTheDocument();
        await waitFor(() => expect(like).toBeEnabled());
        fireEvent.click(like);
        expect(api.likePlayer).toHaveBeenCalledWith("u1");
        expect(await screen.findByRole("button", { name: "You liked Juno" })).toBeDisabled();
    });
});
