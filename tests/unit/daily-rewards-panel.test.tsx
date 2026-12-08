import { ApiError } from "@/lib/api/client";
import type { DailyRewards } from "@/schemas/rewards";
import { it, vi, expect, describe, beforeEach } from "vitest";
import { clearWalletCache } from "@/features/account/wallet-store";
import { DailyRewardsButton } from "@/features/account/daily-rewards";
import { clearDailyRewardsCache } from "@/features/account/me-bootstrap";
import { render, screen, within, fireEvent } from "@testing-library/react";

const rewards = (patch: Partial<DailyRewards> = {}): DailyRewards => ({
    day: "2026-10-21",
    resetsAt: new Date(Date.now() + 3_600_000).toISOString(),
    login: { coins: 200, claimed: false },
    matches: {
        played: 4,
        milestones: [
            { matches: 3, coins: 300, claimed: false, ready: true },
            { matches: 5, coins: 600, claimed: false, ready: false },
            { matches: 7, coins: 1000, claimed: false, ready: false },
            { matches: 10, coins: 2000, claimed: false, ready: false },
        ],
    },
    ready: 2,
    ...patch,
});

const api = vi.hoisted(() => ({ claim: vi.fn() }));
vi.mock("@/lib/auth-client", () => ({
    authClient: {
        useSession: () => ({
            data: {
                user: {
                    id: "u1",
                    email: "felix@example.test",
                    emailVerified: false,
                },
            },
            isPending: false,
            refetch: vi.fn().mockResolvedValue(undefined),
        }),
        sendVerificationEmail: vi.fn().mockResolvedValue({ data: { status: true }, error: null }),
    },
}));
vi.mock("@/lib/api/me", () => ({
    getMeBootstrap: () =>
        Promise.resolve({
            wallet: { coins: 0, shields: 0 },
            rewards: rewards(),
        }),
}));
vi.mock("@/lib/api/coin-tables", () => ({
    getWallet: () => Promise.resolve({ coins: 0, shields: 0 }),
}));
vi.mock("@/lib/api/progress", () => ({
    claimDailyReward: api.claim,
}));

beforeEach(() => {
    clearWalletCache();
    clearDailyRewardsCache();
    api.claim.mockReset();
});

describe("<DailyRewardsButton />", () => {
    it("shows the login bonus and match milestones, and collects them", async () => {
        api.claim.mockResolvedValue({
            coins: 200,
            rewards: rewards({ login: { coins: 200, claimed: true }, ready: 1 }),
        });
        render(<DailyRewardsButton />);
        fireEvent.click(
            await screen.findByRole("button", { name: "Daily rewards: 2 ready to collect" })
        );
        const dialog = within(await screen.findByRole("dialog"));
        expect(dialog.getByText(/played$/)).toHaveTextContent("4/10 played");
        expect(dialog.getByText("1 to go")).toBeInTheDocument();

        const login = within(dialog.getByRole("region", { name: "Daily login bonus" }));
        fireEvent.click(login.getByRole("button", { name: "Collect" }));
        expect(api.claim).toHaveBeenCalledWith({ kind: "login" });
        expect(await login.findByText("Collected")).toBeInTheDocument();

        const matches = within(dialog.getByRole("region", { name: "Match milestones" }));
        fireEvent.click(matches.getByRole("button", { name: "Collect" }));
        expect(api.claim).toHaveBeenLastCalledWith({ kind: "matches", matches: 3 });
    });

    it("explains a 403 EMAIL_NOT_VERIFIED instead of failing silently", async () => {
        api.claim.mockRejectedValue(
            new ApiError("Verify your email first", 403, "EMAIL_NOT_VERIFIED")
        );
        render(<DailyRewardsButton />);
        fireEvent.click(
            await screen.findByRole("button", { name: "Daily rewards: 2 ready to collect" })
        );
        const dialog = within(await screen.findByRole("dialog"));
        const login = within(dialog.getByRole("region", { name: "Daily login bonus" }));
        fireEvent.click(login.getByRole("button", { name: "Collect" }));

        expect(await dialog.findByRole("alert")).toHaveTextContent("Verify your email to play");
        expect(dialog.getByRole("button", { name: "Resend link" })).toBeVisible();
        expect(login.getByRole("button", { name: "Collect" })).toBeEnabled();
    });
});
