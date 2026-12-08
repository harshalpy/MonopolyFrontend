import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CoinTables } from "@/features/landing/coin-tables/coin-tables";

vi.mock("@/features/coin-tables/coin-table-play", () => ({
    CoinTablePlay: () => <div data-testid="coin-table-play" />,
}));

describe("<CoinTables />", () => {
    it("pitches the tables and puts the live picker beside the pitch", () => {
        render(<CoinTables />);
        expect(
            screen.getByRole("heading", { level: 1, name: "Winner collects every entry." })
        ).toBeInTheDocument();
        expect(screen.getByTestId("coin-table-play")).toBeInTheDocument();
    });
});
