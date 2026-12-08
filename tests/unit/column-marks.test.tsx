import { it, expect, describe } from "vitest";
import { screen } from "@testing-library/react";
import { wrap, player, payload } from "./table-fixtures";
import type { PropertySet } from "@/features/game/game-types";
import { PlayerTable } from "@/features/game/table/player-table";

const harbor = (cards: string[], upgrades: Partial<PropertySet> = {}): PropertySet => ({
    id: "s1",
    district: "harbor-lane",
    cards: cards.map((cardId) => ({ cardId, asDistrict: "harbor-lane" })),
    storefront: null,
    skyscraper: null,
    ...upgrades,
});

const BOTH = ["prop-harbor-lane-dockside-walk", "prop-harbor-lane-lantern-pier"];

function renderTable(sets: PropertySet[], showCards = true) {
    const game = payload();
    wrap(
        <PlayerTable
            player={player(0, { sets })}
            seat={game.seats[0]}
            active
            goals={game.view.goals}
            playsLeft={3}
            showCards={showCards}
        />
    );
}

describe("set column marks", () => {
    it("locks a complete set and fills its dots, with no landmark art", () => {
        renderTable([harbor(BOTH)]);

        expect(screen.getByLabelText("Locked")).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "2 of 2 cards" })).toBeInTheDocument();
        expect(screen.queryByRole("img", { name: /landmark/i })).not.toBeInTheDocument();
    });

    it("shows hollow dots and no lock while the set is short", () => {
        renderTable([harbor(BOTH.slice(0, 1))]);

        expect(screen.getByRole("img", { name: "1 of 2 cards" })).toBeInTheDocument();
        expect(screen.queryByLabelText("Locked")).not.toBeInTheDocument();
    });
});
