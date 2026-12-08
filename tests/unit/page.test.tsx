import type { ReactElement } from "react";
import type { CoinTables } from "@/schemas/game";
import { it, vi, expect, describe } from "vitest";
import { Hero } from "@/features/landing/hero/hero";
import { Modes } from "@/features/landing/modes/modes";
import GetTheAppPage from "@/app/(marketing)/get-the-app/page";
import CoinTablesPage from "@/app/(marketing)/coin-tables/page";
import { render, screen, within } from "@testing-library/react";
import { HowToPlay } from "@/features/landing/how-to-play/how-to-play";

vi.mock("@/features/coin-tables/coin-table-play", () => ({ CoinTablePlay: () => null }));

const defaults = { goal: { setsToWin: 3, cashToWin: 15 }, quickestMinutes: 10 };
const coinTables: CoinTables = {
    enabled: true,
    tiers: [
        { id: "bronze", name: "Bronze", entry: 1000 },
        { id: "silver", name: "Silver", entry: 2000 },
    ],
    formats: [
        { id: "3x", label: "3x", players: 3, teams: false, timeLimit: "10m" },
        { id: "4x", label: "4x", players: 4, teams: false, timeLimit: "15m" },
        { id: "4x-teams", label: "4x Teams", players: 4, teams: true, timeLimit: "15m" },
        { id: "5x", label: "5x", players: 5, teams: false, timeLimit: "15m" },
    ],
};

const HomeHero = () => <Hero defaults={defaults} coinTables={coinTables} />;
const ModesSection = () => <Modes coinTables={coinTables} />;
const HowToPlaySection = () => <HowToPlay defaults={defaults} />;

describe("<Hero />", () => {
    it("leads with the game's promise from the Backend's win goal", () => {
        render(<HomeHero />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
            "Build your empire. Three sets and 15M wins."
        );
        expect(screen.getByText("Coin tables are live: 3x, 4x and 5x")).toBeInTheDocument();
        expect(screen.getByText("Silver 4x table won")).toBeInTheDocument();
        expect(screen.getByText("10-minute matches")).toBeInTheDocument();
    });

    it("drops the live numbers when the Backend is down", () => {
        render(<Hero defaults={null} coinTables={null} />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
            "Build your empire. Complete sets. Bank cash. Win."
        );
        expect(screen.queryByText(/Coin tables are live/)).not.toBeInTheDocument();
        expect(screen.queryByText(/table won/)).not.toBeInTheDocument();
    });

    it("sends players to the play hub and to the how-to-play page", () => {
        render(<HomeHero />);

        expect(screen.getByRole("link", { name: "Play free" })).toHaveAttribute("href", "/play");
        expect(screen.getByRole("link", { name: "How to play" })).toHaveAttribute(
            "href",
            "/how-to-play"
        );
    });
});

describe("content pages", () => {
    it.each<[string, () => ReactElement, string]>([
        ["/how-to-play", HowToPlaySection, "Monopoly Deal–style rules. Three plays a turn."],
        ["/modes", ModesSection, "Play Monopoly Deal online your way."],
        ["/coin-tables", CoinTablesPage, "Winner collects every entry."],
        ["/get-the-app", GetTheAppPage, "Take your empire everywhere."],
    ])("%s has a single page heading", (_route, Page, heading) => {
        render(<Page />);

        expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(heading);
    });

    it("lists every mode as available, with no status badges", () => {
        render(<ModesSection />);

        const modes = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
        expect(modes).toEqual([
            "Tutorial",
            "Solo vs bots",
            "Friend mode",
            "Coin tables",
            "Quick Match",
            "Party mode",
        ]);
        expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
        expect(screen.queryByText("Planned")).not.toBeInTheDocument();
        expect(screen.getByText("3x · 4x · 5x")).toBeInTheDocument();
        expect(screen.getByText(/4x also comes as Teams 2v2/)).toBeInTheDocument();
    });

    it("shows the App Store and Google Play as separate cards", () => {
        render(<GetTheAppPage />);

        const stores = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
        expect(stores).toEqual(["App Store", "Google Play"]);
        expect(screen.getAllByText("Coming soon")).toHaveLength(2);
        expect(screen.queryByRole("link", { name: /browser/i })).not.toBeInTheDocument();
    });

    it("explains how to play in three steps", () => {
        render(<HowToPlaySection />);

        const steps = within(screen.getByRole("region", { name: /three plays a turn/i }));
        expect(steps.getAllByRole("listitem")).toHaveLength(3);
        expect(steps.getByText(/Three full sets and 15M in the bank wins\./)).toBeInTheDocument();
    });
});
