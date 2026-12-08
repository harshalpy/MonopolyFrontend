import { it, vi, expect, describe } from "vitest";
import { wrap, player, payload } from "./table-fixtures";
import type { Intent } from "@/features/game/game-types";
import { screen, fireEvent } from "@testing-library/react";
import { PlayerTable } from "@/features/game/table/player-table";
import { tableMovesOf } from "@/features/game/table/table-moves";
import { eventLine, intentLabel } from "@/features/game/intent-label";

const WILD = "wild-harbor-lane-midnight-bay-a";
const STOREFRONT = "action-storefront-a";

const harbor = {
    id: "s1",
    district: "harbor-lane",
    cards: [
        { cardId: "prop-harbor-lane-dockside-walk", asDistrict: "harbor-lane" },
        { cardId: "prop-harbor-lane-lantern-pier", asDistrict: "harbor-lane" },
    ],
    storefront: null,
    skyscraper: null,
};
const bay = {
    id: "s2",
    district: "midnight-bay",
    cards: [{ cardId: WILD, asDistrict: "midnight-bay" }],
    storefront: null,
    skyscraper: null,
};

const legal: Intent[] = [
    { kind: "endTurn" },
    { kind: "place", cardId: STOREFRONT, setId: "s1" },
    { kind: "moveWild", cardId: WILD, asDistrict: "harbor-lane" },
    { kind: "bank", cardId: "money-3-a" },
];

function renderYou(onIntent = vi.fn()) {
    const game = payload({}, legal);
    const you = player(0, { bank: [STOREFRONT, "money-3-a"], sets: [harbor, bay] });
    wrap(
        <PlayerTable
            player={you}
            seat={game.seats[0]}
            active
            goals={game.view.goals}
            playsLeft={3}
            showCards
            moves={tableMovesOf(game.legal)}
            onIntent={onIntent}
        />
    );
    return onIntent;
}

describe("bank now, place later", () => {
    it("groups placements and free moves by the card they move", () => {
        const moves = tableMovesOf(legal);
        expect([...moves.keys()]).toEqual([STOREFRONT, WILD]);
        expect(moves.get("money-3-a")).toBeUndefined();
    });

    it("places a banked Storefront on a full set from your bank", () => {
        const onIntent = renderYou();

        expect(
            screen.queryByRole("button", { name: "Place Mynt note from your bank" })
        ).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Place Storefront from your bank" }));
        expect(screen.getByRole("dialog", { name: "Storefront" })).toHaveTextContent(
            "This uses 1 of your plays"
        );
        fireEvent.click(screen.getByRole("button", { name: /Put on Harbor Lane/ }));

        expect(onIntent).toHaveBeenCalledWith({ kind: "place", cardId: STOREFRONT, setId: "s1" });
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("moves a placed Twin Wild for one play", () => {
        const onIntent = renderYou();

        fireEvent.click(screen.getByRole("button", { name: "Move Twin Wild" }));
        expect(screen.getByRole("dialog")).toHaveTextContent("Moving this uses 1 of your plays");
        fireEvent.click(screen.getByRole("button", { name: /Move to Harbor Lane/ }));

        expect(onIntent).toHaveBeenCalledWith({
            kind: "moveWild",
            cardId: WILD,
            asDistrict: "harbor-lane",
        });
    });

    it("moves a placed Storefront to the bank for one play", () => {
        const onIntent = vi.fn();
        const moveLegal: Intent[] = [
            { kind: "endTurn" },
            { kind: "moveUpgrade", cardId: STOREFRONT, setId: "s2" },
            { kind: "bankUpgrade", cardId: STOREFRONT },
        ];
        const game = payload({}, moveLegal);
        const you = player(0, {
            sets: [{ ...harbor, storefront: STOREFRONT }, bay],
        });
        wrap(
            <PlayerTable
                player={you}
                seat={game.seats[0]}
                active
                goals={game.view.goals}
                playsLeft={3}
                showCards
                moves={tableMovesOf(game.legal)}
                onIntent={onIntent}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Move Storefront" }));
        expect(screen.getByRole("dialog", { name: "Storefront" })).toHaveTextContent(
            "Moving this uses 1 of your plays"
        );
        fireEvent.click(screen.getByRole("button", { name: /Move to Bank/ }));

        expect(onIntent).toHaveBeenCalledWith({ kind: "bankUpgrade", cardId: STOREFRONT });
    });

    it("labels the new moves and logs their events", () => {
        const names = {
            card: (id: string) => (id === WILD ? { name: "Twin Wild", value: 2 } : undefined),
            districtName: (id: string) => (id === "harbor-lane" ? "Harbor Lane" : id),
            seatName: (seat: number) => `Seat ${seat}`,
            setName: (setId: string) => (setId === "s1" ? "Harbor Lane" : "?"),
        };
        expect(intentLabel({ kind: "place", cardId: WILD, asDistrict: "harbor-lane" }, names)).toBe(
            "Lay as Harbor Lane"
        );
        expect(intentLabel({ kind: "moveUpgrade", cardId: "x", setId: "s1" }, names)).toBe(
            "Move to Harbor Lane"
        );
        expect(intentLabel({ kind: "bankUpgrade", cardId: "x" }, names)).toBe("Move to Bank");
        const seats = payload().seats;
        expect(
            eventLine(
                {
                    type: "bank.placed",
                    seat: 0,
                    cardId: WILD,
                    setId: "s1",
                    asDistrict: "harbor-lane",
                },
                names,
                seats
            )
        ).toBe("Felix laid Twin Wild from the bank as Harbor Lane");
        expect(
            eventLine(
                { type: "upgrade.moved", seat: 1, cardId: WILD, fromSetId: "s1", setId: "s2" },
                names,
                seats
            )
        ).toBe("Ava (bot) moved Twin Wild to another set");
    });
});
