import { ApiError } from "@/lib/api/client";
import { it, vi, expect, describe, beforeEach } from "vitest";
import { SiteHeader } from "@/components/site-header/site-header";
import { VerifyEmailNotice } from "@/features/account/verify-email";
import { CoinTablePlay } from "@/features/coin-tables/coin-table-play";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

const { authClient, session, refetch, queue } = vi.hoisted(() => ({
    authClient: { useSession: vi.fn(), sendVerificationEmail: vi.fn(), signOut: vi.fn() },
    session: {
        current: {
            user: {
                id: "u1",
                name: "Felix Fox",
                email: "felix@example.test",
                image: null,
                emailVerified: false,
            },
        },
    },
    refetch: vi.fn(),
    queue: { join: vi.fn() },
}));
vi.mock("@/lib/auth-client", () => ({ authClient }));
vi.mock("next/navigation", () => ({
    usePathname: () => "/",
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/features/account/wallet-store", () => ({
    useWallet: () => ({
        coins: 50,
        shields: 0,
        comeback: { available: true, coins: 200, below: 100 },
    }),
    refreshWallet: vi.fn(),
    setWallet: vi.fn(),
}));
vi.mock("@/lib/api/coin-tables", () => ({
    getCoinTables: () =>
        Promise.resolve({
            enabled: true,
            tiers: [{ id: "bronze", name: "Bronze", entry: 10 }],
            formats: [{ id: "3x", label: "3x", players: 3, teams: false, timeLimit: "10m" }],
        }),
    getCoinQueue: () => Promise.resolve({ status: "idle" }),
    joinCoinQueue: queue.join,
    leaveCoinQueue: vi.fn(),
    claimComeback: vi.fn(),
}));
vi.mock("@/lib/api/progress", () => ({
    claimDailyReward: vi.fn(),
}));
const verified = (emailVerified: boolean) => {
    session.current.user.emailVerified = emailVerified;
};

beforeEach(() => {
    verified(false);
    refetch.mockReset().mockResolvedValue(undefined);
    authClient.sendVerificationEmail.mockReset();
    authClient.useSession.mockImplementation(() => ({
        data: session.current,
        isPending: false,
        refetch,
    }));
});

describe("<VerifyEmailNotice />", () => {
    it("re-reads the session past the cookie cache once per page, in case the link was just opened", async () => {
        render(<VerifyEmailNotice />);
        render(<VerifyEmailNotice />);
        await waitFor(() =>
            expect(refetch).toHaveBeenCalledWith({ query: { disableCookieCache: true } })
        );
        expect(refetch).toHaveBeenCalledTimes(1);
    });

    it("resends the verification email, landing on /play", async () => {
        authClient.sendVerificationEmail.mockResolvedValue({ data: { status: true }, error: null });
        render(<VerifyEmailNotice />);

        expect(await screen.findByText("Verify your email to play")).toBeVisible();
        fireEvent.click(screen.getByRole("button", { name: "Resend link" }));

        expect(await screen.findByRole("button", { name: "Sent" })).toBeDisabled();
        expect(authClient.sendVerificationEmail).toHaveBeenCalledWith({
            email: "felix@example.test",
            callbackURL: "/play",
        });
        expect(screen.getByText(/New link sent to felix@example.test/)).toBeVisible();
    });

    it("explains a refused resend and lets you try again", async () => {
        authClient.sendVerificationEmail.mockResolvedValue({
            data: null,
            error: { status: 429 },
        });
        render(<VerifyEmailNotice />);

        fireEvent.click(await screen.findByRole("button", { name: "Resend link" }));

        expect(
            await screen.findByText("Too many attempts. Wait a minute and try again.")
        ).toBeVisible();
        expect(screen.getByRole("button", { name: "Resend link" })).toBeEnabled();
    });

    it("renders nothing once the email is verified", async () => {
        verified(true);
        render(<VerifyEmailNotice />);
        await waitFor(() => {
            expect(screen.queryByRole("status")).not.toBeInTheDocument();
        });
    });

    it("has no dismiss control", async () => {
        render(<VerifyEmailNotice />);
        expect(await screen.findByRole("status")).toBeVisible();
        expect(
            screen.queryByRole("button", { name: /dismiss|close|hide/i })
        ).not.toBeInTheDocument();
    });
});

describe("unverified accounts elsewhere", () => {
    it("shows the notice only in the site header, not as a page banner", async () => {
        render(<SiteHeader />);
        expect(await screen.findByRole("status")).toHaveTextContent("Verify your email to play");
        expect(screen.getByRole("button", { name: "Resend link" })).toBeVisible();
    });

    it("hides Comeback and explains a 403 EMAIL_NOT_VERIFIED on join", async () => {
        queue.join.mockRejectedValue(
            new ApiError("Verify your email first", 403, "EMAIL_NOT_VERIFIED")
        );
        render(<CoinTablePlay />);

        expect(screen.queryByText(/Take a Comeback grant/)).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Resend link" })).not.toBeInTheDocument();
        fireEvent.click(await screen.findByRole("button", { name: "Join a Bronze 3x table" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Verify your email to play");
        expect(screen.getByRole("button", { name: "Resend link" })).toBeVisible();
    });

    it("keep the Comeback grant for verified players", async () => {
        verified(true);
        render(<CoinTablePlay />);
        expect(await screen.findByText(/Take a Comeback grant/)).toBeVisible();
    });
});
