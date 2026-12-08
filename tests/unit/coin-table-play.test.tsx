import { it, vi, expect, describe } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CoinTablePlay } from "@/features/coin-tables/coin-table-play";

const api = vi.hoisted(() => ({
    joinCoinQueue: vi.fn(),
    leaveCoinQueue: vi.fn(),
    tablesDown: false,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/lib/auth-client", () => ({
    authClient: { useSession: () => ({ data: { user: { id: "u1" } }, isPending: false }) },
}));
vi.mock("@/features/account/wallet-store", () => ({
    useWallet: () => ({ coins: 2_500, shields: 0 }),
    refreshWallet: vi.fn(),
}));
vi.mock("@/lib/api/coin-tables", () => ({
    getCoinTables: () =>
        api.tablesDown
            ? Promise.reject(new Error("down"))
            : Promise.resolve({
                  enabled: true,
                  tiers: [
                      { id: "bronze", name: "Bronze", entry: 1000 },
                      { id: "silver", name: "Silver", entry: 2000 },
                      { id: "gold", name: "Gold", entry: 4000 },
                  ],
                  formats: [
                      { id: "3x", label: "3x", players: 3, teams: false, timeLimit: "10m" },
                      {
                          id: "4x-teams",
                          label: "4x Teams",
                          players: 4,
                          teams: true,
                          timeLimit: "15m",
                      },
                  ],
              }),
    getCoinQueue: () => Promise.resolve({ status: "idle" }),
    joinCoinQueue: api.joinCoinQueue,
    leaveCoinQueue: api.leaveCoinQueue,
}));

describe("<CoinTablePlay />", () => {
    it("shows the load error on its own, without a spinner underneath", async () => {
        api.tablesDown = true;
        try {
            render(<CoinTablePlay />);
            expect(await screen.findByText(/Couldn't load the Coin tables/)).toBeInTheDocument();
            expect(screen.queryByLabelText("Loading")).not.toBeInTheDocument();
        } finally {
            api.tablesDown = false;
        }
    });

    it("opens one tier at a time with its details, locks tiers you can't afford, and joins", async () => {
        api.joinCoinQueue.mockResolvedValue({
            status: "waiting",
            tier: "silver",
            format: "3x",
            joinedAt: Date.now(),
            waiting: 1,
            players: 3,
        });
        render(<CoinTablePlay />);

        const bronze = await screen.findByRole("button", { name: /^Bronze/ });
        expect(bronze).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByRole("button", { name: /^Silver/ })).toHaveTextContent("6,000");

        fireEvent.click(screen.getByRole("button", { name: /^Gold/ }));
        expect(bronze).toHaveAttribute("aria-expanded", "false");
        expect(screen.getByRole("button", { name: "Need 1,500 more Coins" })).toBeDisabled();

        fireEvent.click(screen.getByRole("button", { name: /^Silver/ }));
        expect(screen.queryByText("Your balance")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Join a Silver 3x table" }));

        expect(await screen.findByText("Finding Silver 3x players…")).toBeInTheDocument();
        expect(api.joinCoinQueue).toHaveBeenCalledWith("silver", "3x");
        expect(screen.getByRole("list", { name: "1 of 3 seats filled" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Leave the queue/ })).toBeInTheDocument();
    });

    it("halves the prize at a Teams table", async () => {
        render(<CoinTablePlay />);
        fireEvent.click(await screen.findByRole("radio", { name: "4x Teams" }));
        expect(screen.getByRole("button", { name: /^Bronze/ })).toHaveTextContent("2,000");
        expect(screen.getByText("Each winner collects")).toBeInTheDocument();
    });
});
