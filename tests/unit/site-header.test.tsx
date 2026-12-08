import { it, vi, expect, describe, beforeEach } from "vitest";
import { SiteHeader } from "@/components/site-header/site-header";
import { clearWalletCache } from "@/features/account/wallet-store";
import { clearDailyRewardsCache } from "@/features/account/me-bootstrap";
import { render, screen, within, fireEvent } from "@testing-library/react";

const pathname = vi.hoisted(() => ({ current: "/" }));
const session = vi.hoisted(() => ({
    current: null as null | {
        user: { id: string; name: string; email: string; image: string | null };
    },
}));
vi.mock("next/navigation", () => ({
    usePathname: () => pathname.current,
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/api/me", () => ({
    getMeBootstrap: () =>
        Promise.resolve({
            wallet: { coins: 123_456, shields: 2 },
            rewards: {
                day: "2026-10-21",
                resetsAt: "2026-10-22T00:00:00.000Z",
                login: { coins: 200, claimed: false },
                matches: {
                    played: 3,
                    milestones: [
                        { matches: 3, coins: 300, claimed: false, ready: true },
                        { matches: 5, coins: 600, claimed: false, ready: false },
                    ],
                },
                ready: 2,
            },
        }),
}));
vi.mock("@/lib/api/coin-tables", () => ({
    getWallet: () => Promise.resolve({ coins: 123_456, shields: 2 }),
}));
vi.mock("@/lib/api/progress", () => ({
    claimDailyReward: vi.fn(),
}));
vi.mock("@/lib/auth-client", () => ({
    authClient: {
        useSession: () => ({ data: session.current, isPending: false }),
        signOut: vi.fn(),
    },
}));

beforeEach(() => {
    clearWalletCache();
    clearDailyRewardsCache();
});

describe("<SiteHeader />", () => {
    it("links to log in and sign up", () => {
        render(<SiteHeader />);

        const header = within(screen.getByRole("banner"));
        expect(header.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
        expect(header.getByRole("link", { name: "Sign up" })).toHaveAttribute("href", "/signup");
    });

    it("lists the guides in the Learn menu and keeps Get the app beside the account", () => {
        render(<SiteHeader />);

        const main = within(screen.getByRole("navigation", { name: "Main" }));
        expect(main.getByRole("link", { name: "Coin tables" })).toHaveAttribute(
            "href",
            "/coin-tables"
        );
        expect(main.queryByRole("link", { name: "Get the app" })).not.toBeInTheDocument();
        const header = within(screen.getByRole("banner"));
        expect(header.getAllByRole("link", { name: "Get the app" })[0]).toHaveAttribute(
            "href",
            "/get-the-app"
        );
        fireEvent.keyDown(main.getByRole("button", { name: "Learn" }), { key: "Enter" });
        const menu = within(screen.getByRole("menu"));
        expect(
            menu.getAllByRole("menuitem").map((item) => item.getAttribute("aria-label"))
        ).toEqual(["Tutorial", "How to play", "Rules", "Cards", "Modes"]);
        expect(menu.getByRole("menuitem", { name: "How to play" })).toHaveAttribute(
            "href",
            "/how-to-play"
        );
        expect(menu.getByRole("menuitem", { name: "Rules" })).toHaveAttribute("href", "/rules");
        expect(menu.getByRole("menuitem", { name: "How to play" })).toHaveAccessibleDescription(
            "Monopoly Deal how to play: turns, sets, rent"
        );
        expect(menu.getByRole("menuitem", { name: "Rules" })).toHaveAccessibleDescription(
            "Full Monopoly Deal rules and rulebook"
        );
    });

    it("marks the page you're on", () => {
        pathname.current = "/modes";
        render(<SiteHeader />);

        const main = within(screen.getByRole("navigation", { name: "Main" }));
        fireEvent.keyDown(main.getByRole("button", { name: "Learn" }), { key: "Enter" });
        const menu = within(screen.getByRole("menu"));
        expect(menu.getByRole("menuitem", { name: "Modes" })).toHaveAttribute(
            "aria-current",
            "page"
        );
        expect(menu.getByRole("menuitem", { name: "Cards" })).not.toHaveAttribute("aria-current");
        pathname.current = "/";
    });

    it("opens the mobile menu as a sheet and closes it again", () => {
        render(<SiteHeader />);

        fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
        const sheet = within(screen.getByRole("dialog", { name: "Deal Empire" }));
        expect(sheet.getByRole("link", { name: "Coin tables" })).toHaveAttribute(
            "href",
            "/coin-tables"
        );

        fireEvent.click(sheet.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("shows the signed-in player instead of Log in and Sign up", () => {
        session.current = {
            user: { id: "u1", name: "Felix Fox", email: "felix@example.test", image: null },
        };
        render(<SiteHeader />);

        const header = within(screen.getByRole("banner"));
        expect(header.getByRole("button", { name: "Account menu" })).toHaveTextContent(
            "FFFelix Fox"
        );
        expect(header.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
        const sheet = within(screen.getByRole("dialog", { name: "Deal Empire" }));
        expect(sheet.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
        session.current = null;
    });

    it("puts the playable screens first and shows the signed-in player's Coins", async () => {
        session.current = {
            user: { id: "u1", name: "Felix Fox", email: "felix@example.test", image: null },
        };
        render(<SiteHeader />);

        const links = within(screen.getByRole("navigation", { name: "Main" }))
            .getAllByRole("link")
            .map((link) => link.textContent);
        expect(links).toEqual(["Play", "Play online", "Daily Deal", "Coin tables"]);
        const banner = within(screen.getByRole("banner"));
        const chip = await banner.findByLabelText(/123,456 Coins, 2 No-Coin-Loss Shields/);
        expect(banner.queryByRole("link", { name: /123,456 Coins/ })).not.toBeInTheDocument();
        expect(
            await banner.findByRole("button", {
                name: "Daily rewards: 2 ready to collect",
            })
        ).toBeInTheDocument();
        expect(chip).toHaveTextContent("123.5K");
        session.current = null;
    });
});
