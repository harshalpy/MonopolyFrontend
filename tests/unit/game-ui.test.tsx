import type { ReactNode } from "react";
import { deckArt } from "@/lib/deck-art";
import type { Catalogue } from "@/schemas/game";
import { Results } from "@/features/game/results";
import { Hand } from "@/features/game/table/hand";
import { it, vi, expect, describe } from "vitest";
import { CardFace } from "@/features/game/card-face";
import { PromptBar } from "@/features/game/table/prompt-bar";
import { TeamBanner } from "@/features/game/table/team-parts";
import { AwayDialog } from "@/features/game/table/away-dialog";
import { PlayerTable } from "@/features/game/table/player-table";
import { render, screen, fireEvent } from "@testing-library/react";
import { CatalogueProvider } from "@/features/game/catalogue-context";
import { eventLine, intentLabel } from "@/features/game/intent-label";
import { TablePiles, lastPlayOf } from "@/features/game/table/table-piles";
import type { GamePayload, PublicPlayer } from "@/features/game/game-types";

const catalogue: Catalogue = {
    districts: [
        {
            id: "harbor-lane",
            name: "Harbor Lane",
            rent: [1, 3],
            value: 1,
            upgradable: true,
            color: "#b07a52",
            group: "Brown",
        },
        {
            id: "midnight-bay",
            name: "Midnight Bay",
            rent: [4, 8],
            value: 4,
            upgradable: true,
            color: "#6b8cff",
            group: "Dark Blue",
        },
    ],
    cards: [
        { id: "money-3-a", type: "money", name: "Mynt note", value: 3, art: "money-3" },
        {
            id: "action-veto-a",
            type: "action",
            name: "Veto",
            value: 4,
            art: "action-veto",
            action: "veto",
        },
        {
            id: "action-collect-dues-a",
            type: "action",
            name: "Collect Dues",
            value: 3,
            art: "action-collect-dues",
            action: "collectDues",
        },
        {
            id: "prop-harbor-lane-dockside-walk",
            type: "property",
            name: "Dockside Walk",
            value: 1,
            art: "prop-harbor-lane-dockside-walk",
            district: "harbor-lane",
        },
        {
            id: "wild-sky-terrace-harbor-lane-a",
            type: "wild",
            name: "Twin Wild",
            value: 1,
            art: "wild-sky-terrace-harbor-lane",
            districts: ["sky-terrace", "harbor-lane"],
        },
        {
            id: "rent-harbor-lane-sky-terrace-a",
            type: "rent",
            name: "Twin Rent",
            value: 1,
            art: "rent-harbor-lane-sky-terrace",
            districts: ["harbor-lane", "sky-terrace"],
        },
        {
            id: "rent-citywide-a",
            type: "rent",
            name: "Citywide Rent",
            value: 3,
            art: "rent-citywide",
            districts: "any",
        },
        {
            id: "action-swap-meet-a",
            type: "action",
            name: "Swap Meet",
            value: 3,
            art: "action-swap-meet",
            action: "swapMeet",
        },
        {
            id: "wild-spectrum-a",
            type: "wild",
            name: "Spectrum Wild",
            value: 0,
            art: "wild-spectrum",
            districts: ["harbor-lane", "sky-terrace", "blossom-row"],
        },
    ],
};

const wrap = (node: ReactNode) =>
    render(<CatalogueProvider catalogue={catalogue}>{node}</CatalogueProvider>);

function payload(
    overrides: Partial<GamePayload["view"]> = {},
    legal: GamePayload["legal"] = []
): GamePayload {
    return {
        type: "game.state",
        matchId: "m1",
        legal,
        events: [],
        startedAt: Date.now() - 60_000,
        deadlines: { turnEndsAt: null, promptEndsAt: null, clockEndsAt: null },
        seats: [
            {
                seat: 0,
                playerId: "u0",
                name: "Felix",
                image: null,
                isBot: false,
                away: false,
                connected: true,
            },
            {
                seat: 1,
                playerId: null,
                name: "Ava (bot)",
                image: "/bots/ava.jpg",
                isBot: true,
                away: false,
                connected: true,
            },
            {
                seat: 2,
                playerId: null,
                name: "Rio (bot)",
                image: "/bots/rio.jpg",
                isBot: true,
                away: false,
                connected: true,
            },
        ],
        view: {
            matchId: "m1",
            seq: 1,
            phase: "playing",
            you: { seat: 0, hand: ["money-3-a", "prop-harbor-lane-dockside-walk"] },
            players: [],
            deckCount: 80,
            discardTop: null,
            turn: { seat: 0, playsUsed: 0, number: 1, playsLeft: 3 },
            goals: { setsToWin: 3, cashToWin: 15 },
            pending: null,
            prompts: [],
            result: null,
            ...overrides,
        },
    };
}

const names = {
    card: (id: string) => catalogue.cards.find((c) => c.id === id),
    districtName: (id: string) => (id === "harbor-lane" ? "Harbor Lane" : id),
    seatName: (seat: number) => ["Felix", "Ava (bot)"][seat] ?? "?",
};

describe("intent and event labels", () => {
    it("describe moves in plain words", () => {
        expect(intentLabel({ kind: "bank", cardId: "money-3-a" }, names)).toBe("Bank as 3M");
        expect(intentLabel({ kind: "lay", cardId: "x", asDistrict: "harbor-lane" }, names)).toBe(
            "Lay in Harbor Lane"
        );
        expect(
            intentLabel(
                { kind: "rent", cardId: "r", district: "harbor-lane", surgeCardIds: ["s"] },
                names
            )
        ).toBe("Charge Harbor Lane rent ×2 to everyone");
        expect(
            intentLabel(
                {
                    kind: "action",
                    cardId: "q",
                    targetSeat: 1,
                    targetCardId: "prop-harbor-lane-dockside-walk",
                },
                names
            )
        ).toBe("Take Dockside Walk · Ava (bot)");
        expect(intentLabel({ kind: "endTurn" }, names)).toBe("End turn");
    });

    it("turn events into table-log lines", () => {
        const seats = payload().seats;
        expect(
            eventLine(
                {
                    type: "payment.made",
                    from: 1,
                    to: 0,
                    amount: 3,
                    cardIds: ["money-3-a"],
                },
                names,
                seats,
                0
            )
        ).toBe("You received Mynt note (3M) from Ava (bot)");
        expect(
            eventLine(
                {
                    type: "payment.made",
                    from: 1,
                    to: 0,
                    amount: 1,
                    cardIds: ["prop-harbor-lane-dockside-walk"],
                },
                names,
                seats,
                0
            )
        ).toBe("You received Dockside Walk (1M) from Ava (bot)");
        expect(
            eventLine({ type: "payment.made", from: 1, to: 0, amount: 0, due: 2 }, names, seats, 0)
        ).toBe("Ava (bot) doesn't have 2M");
        expect(eventLine({ type: "cards.drawn", seat: 0 }, names, seats)).toBeNull();
    });
});

describe("<PromptBar />", () => {
    it("offers Accept and Veto when an action targets you", () => {
        const onIntent = vi.fn();
        const game = payload({
            phase: "pending",
            pending: {
                id: "p",
                sourceSeat: 1,
                cardIds: ["action-collect-dues-a"],
                effect: { kind: "payment" },
                targets: [],
            },
            prompts: [
                { kind: "respond", targetSeat: 0, asSource: false, vetoCardIds: ["action-veto-a"] },
            ],
        });
        wrap(
            <PromptBar
                game={game}
                onIntent={onIntent}
                discardPicks={[]}
                deadline={Date.now() + 8000}
            />
        );

        expect(screen.getByRole("status")).toHaveTextContent(
            "Ava (bot) played Collect Dues on you."
        );
        fireEvent.click(screen.getByRole("button", { name: "Play Veto" }));
        expect(onIntent).toHaveBeenCalledWith({
            kind: "respond",
            targetSeat: 0,
            vetoCardId: "action-veto-a",
        });
    });

    it("opens a chooser with the suggested cards picked, and pays them", () => {
        const onIntent = vi.fn();
        wrap(<PromptBar game={payGame()} onIntent={onIntent} discardPicks={[]} deadline={null} />);
        const dialog = screen.getByRole("dialog", { name: /Pay 2M to Ava \(bot\)/ });
        expect(dialog).toHaveTextContent("You'll overpay by 1M");
        fireEvent.click(screen.getByRole("button", { name: "Pay 3M" }));
        expect(onIntent).toHaveBeenCalledWith({ kind: "pay", cardIds: ["money-3-a"] });
    });

    it("requires the bank first, then lets you add properties", () => {
        const onIntent = vi.fn();
        // 3M bank cannot cover 5M - properties unlock only after every bank card is picked.
        wrap(
            <PromptBar
                game={payGame({ amountDue: 5 })}
                onIntent={onIntent}
                discardPicks={[]}
                deadline={null}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: "Mynt note, 3M" }));
        expect(screen.getByRole("button", { name: "Pay 0M" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Dockside Walk, 1M" }));
        expect(screen.getByRole("button", { name: "Pay 0M" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Mynt note, 3M" }));
        expect(screen.getByText("Pick 2M more")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Dockside Walk, 1M" }));
        expect(screen.getByText("That's everything you have")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Pay 4M" }));
        expect(onIntent).toHaveBeenCalledWith({
            kind: "pay",
            cardIds: ["money-3-a", "prop-harbor-lane-dockside-walk"],
        });
    });
});

function payGame(overrides: Partial<GamePayload["view"]> & { amountDue?: number } = {}) {
    const { amountDue = 2, ...view } = overrides;
    return payload({
        phase: "pending",
        prompts: [{ kind: "pay", amountDue, suggested: ["money-3-a"] }],
        pending: {
            id: "p1",
            sourceSeat: 1,
            cardIds: ["action-collect-dues-a"],
            effect: { kind: "payment", amount: amountDue },
            targets: [{ seat: 0, vetoes: 0, awaiting: "target", status: "paying", amountDue }],
        },
        players: [
            {
                seat: 0,
                playerId: "u0",
                isBot: false,
                team: null,
                handCount: 2,
                bank: ["money-3-a"],
                sets: [
                    {
                        id: "s1",
                        district: "harbor-lane",
                        cards: [
                            { cardId: "prop-harbor-lane-dockside-walk", asDistrict: "harbor-lane" },
                        ],
                        storefront: null,
                        skyscraper: null,
                    },
                ],
            },
        ],
        ...view,
    });
}

describe("<Hand />", () => {
    it("plays a card with a single legal move on one tap", () => {
        const onIntent = vi.fn();
        const game = payload({}, [{ kind: "bank", cardId: "money-3-a" }, { kind: "endTurn" }]);
        wrap(
            <Hand
                game={game}
                onIntent={onIntent}
                discarding={false}
                discardPicks={[]}
                onToggleDiscard={vi.fn()}
            />
        );

        const [money, property] = screen.getAllByRole("button");
        expect(property).toBeDisabled();
        fireEvent.click(money!);
        expect(onIntent).toHaveBeenCalledWith({ kind: "bank", cardId: "money-3-a" });
    });

    it("opens a dialog to pick a target when a card has several moves", () => {
        const onIntent = vi.fn();
        const game = payload({ you: { seat: 0, hand: ["action-collect-dues-a"] } }, [
            { kind: "bank", cardId: "action-collect-dues-a" },
            { kind: "action", cardId: "action-collect-dues-a", targetSeat: 1 },
        ]);
        wrap(
            <Hand
                game={game}
                onIntent={onIntent}
                discarding={false}
                discardPicks={[]}
                onToggleDiscard={vi.fn()}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: /Collect Dues/ }));
        expect(screen.getByRole("dialog", { name: "Collect Dues" })).toBeInTheDocument();
        expect(onIntent).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: /^Ava \(bot\)/ }));
        expect(onIntent).toHaveBeenCalledWith({
            kind: "action",
            cardId: "action-collect-dues-a",
            targetSeat: 1,
        });
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("closes the dialog when the card can no longer be played", () => {
        const options = [
            { kind: "bank" as const, cardId: "action-collect-dues-a" },
            { kind: "action" as const, cardId: "action-collect-dues-a", targetSeat: 1 },
        ];
        const props = {
            onIntent: vi.fn(),
            discarding: false,
            discardPicks: [],
            onToggleDiscard: vi.fn(),
        };
        const view = { you: { seat: 0, hand: ["action-collect-dues-a"] } };
        const { rerender } = wrap(<Hand game={payload(view, options)} {...props} />);
        fireEvent.click(screen.getByRole("button", { name: /Collect Dues/ }));
        expect(screen.getByRole("dialog")).toBeInTheDocument();

        rerender(
            <CatalogueProvider catalogue={catalogue}>
                <Hand game={payload(view, [])} {...props} />
            </CatalogueProvider>
        );
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});

describe("<AwayDialog />", () => {
    it("pops up while you're Away and brings you back", () => {
        const onBack = vi.fn();
        render(<AwayDialog open onBack={onBack} />);
        expect(screen.getByRole("dialog", { name: "You’re Away" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "I’m back" }));
        expect(onBack).toHaveBeenCalledOnce();
    });

    it("counts Escape as coming back", () => {
        const onBack = vi.fn();
        render(<AwayDialog open onBack={onBack} />);
        fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
        expect(onBack).toHaveBeenCalledOnce();
    });
});

describe("<PlayerTable />", () => {
    it("opens a player's cards when you click their name", () => {
        const game = payload();
        const player = {
            seat: 1,
            playerId: "b1",
            isBot: true,
            team: null,
            handCount: 4,
            bank: ["money-3-a"],
            sets: [
                {
                    id: "s1",
                    district: "harbor-lane",
                    cards: [
                        { cardId: "prop-harbor-lane-dockside-walk", asDistrict: "harbor-lane" },
                    ],
                    storefront: null,
                    skyscraper: null,
                },
            ],
        };
        wrap(
            <PlayerTable
                player={player}
                seat={game.seats[1]}
                active={false}
                goals={game.view.goals}
                playsLeft={null}
                compact
            />
        );
        fireEvent.click(screen.getByRole("button", { name: "See Ava (bot)'s cards" }));
        const dialog = screen.getByRole("dialog", { name: /Ava \(bot\)/ });
        expect(dialog).toHaveTextContent("Harbor Lane");
        expect(dialog).toHaveTextContent("Bank3M/15M1 card");
        expect(dialog).toHaveTextContent("Net worth4M");
    });

    it("marks your teammate and shows their hand face up", () => {
        const game = payload();
        const mate: PublicPlayer = {
            seat: 1,
            playerId: "b1",
            isBot: true,
            team: 0,
            handCount: 2,
            hand: ["money-3-a", "action-veto-a"],
            bank: [],
            sets: [],
        };
        wrap(
            <PlayerTable
                player={mate}
                seat={game.seats[1]}
                active={false}
                goals={game.view.goals}
                playsLeft={null}
                teammate="partner"
            />
        );
        expect(screen.getByText("Teammate")).toBeInTheDocument();
        expect(screen.getByText("Their hand · 2")).toBeInTheDocument();
        expect(screen.getByRole("list", { name: "Teammate's hand" }).children).toHaveLength(2);
    });

    it("summarizes opponent sets and bank as text", () => {
        const game = payload();
        const player: PublicPlayer = {
            seat: 0,
            playerId: "u0",
            isBot: false,
            team: null,
            handCount: 6,
            bank: ["money-3-a"],
            sets: [
                {
                    id: "s1",
                    district: "harbor-lane",
                    cards: [
                        {
                            cardId: "prop-harbor-lane-dockside-walk",
                            asDistrict: "harbor-lane",
                        },
                        {
                            cardId: "wild-sky-terrace-harbor-lane-a",
                            asDistrict: "harbor-lane",
                        },
                    ],
                    storefront: null,
                    skyscraper: null,
                },
                {
                    id: "s2",
                    district: "harbor-lane",
                    cards: [
                        {
                            cardId: "action-veto-a",
                            asDistrict: "harbor-lane",
                        },
                    ],
                    storefront: null,
                    skyscraper: null,
                },
            ],
        };
        wrap(
            <PlayerTable
                player={player}
                seat={game.seats[0]}
                active={false}
                goals={game.view.goals}
                playsLeft={null}
            />
        );
        expect(screen.getByText("1 complete · 1 partial")).toBeInTheDocument();
        expect(screen.getByText("3M")).toBeInTheDocument();
        expect(document.querySelectorAll("[data-card-size='xs']")).toHaveLength(0);
    });

    it("shows your property and bank card faces when showCards is on", () => {
        const game = payload();
        const player: PublicPlayer = {
            seat: 0,
            playerId: "u0",
            isBot: false,
            team: null,
            handCount: 3,
            bank: ["money-3-a"],
            sets: [
                {
                    id: "s1",
                    district: "harbor-lane",
                    cards: [
                        {
                            cardId: "prop-harbor-lane-dockside-walk",
                            asDistrict: "harbor-lane",
                        },
                    ],
                    storefront: null,
                    skyscraper: null,
                },
            ],
        };
        wrap(
            <PlayerTable
                player={player}
                seat={game.seats[0]}
                active={false}
                goals={game.view.goals}
                playsLeft={null}
                showCards
            />
        );
        expect(document.querySelectorAll("[data-card-size='xs']").length).toBeGreaterThanOrEqual(1);
        expect(document.querySelectorAll("[data-card-size='sm']").length).toBeGreaterThanOrEqual(1);
        expect(screen.getByText(/Harbor Lane/)).toBeInTheDocument();
    });
});

describe("<CardFace />", () => {
    it("loads deck art from the static WebP URL, not the image optimizer", () => {
        wrap(<CardFace cardId="money-3-a" size="sm" />);
        const img = screen.getByRole("img", { name: "Mynt note, 3M" });
        expect(img).toHaveAttribute("src", deckArt("money-3"));
        expect(img.getAttribute("src") ?? "").not.toContain("/_next/image");
        expect(img.getAttribute("srcset")).toBeNull();
    });

    it("turns a Twin Wild over when it's laid as its second district", () => {
        wrap(
            <>
                <CardFace cardId="wild-sky-terrace-harbor-lane-a" asDistrict="sky-terrace" />
                <CardFace cardId="wild-sky-terrace-harbor-lane-a" asDistrict="harbor-lane" />
            </>
        );
        const [first, second] = screen.getAllByRole("img", { name: "Twin Wild, 1M" });
        expect(first?.parentElement).not.toHaveClass("rotate-180");
        expect(second?.parentElement).toHaveClass("rotate-180");
    });

    it("never turns a Spectrum Wild over", () => {
        wrap(<CardFace cardId="wild-spectrum-a" asDistrict="sky-terrace" />);
        expect(screen.getByRole("img", { name: "Spectrum Wild" }).parentElement).not.toHaveClass(
            "rotate-180"
        );
    });

    it("keeps the same fixed box for every sm face, including upside-down wilds", () => {
        wrap(
            <>
                <CardFace
                    cardId="wild-sky-terrace-harbor-lane-a"
                    asDistrict="harbor-lane"
                    size="sm"
                />
                <CardFace cardId="prop-harbor-lane-dockside-walk" size="sm" />
                <CardFace cardId="money-3-a" size="sm" />
            </>
        );
        const boxes = screen.getAllByRole("img").map((img) => img.closest("[data-card]"));
        for (const box of boxes) {
            expect(box).toHaveAttribute("data-card-size", "sm");
            expect(box).toHaveStyle({ width: "56px", height: "86px" });
        }
    });
});

describe("<TablePiles />", () => {
    it("shows the deck count and the last card someone put down", () => {
        const log = [
            { type: "card.banked", seat: 0, cardId: "money-3-a" },
            { type: "cards.drawn", seat: 1, count: 2, cardIds: [] },
            { type: "action.played", seat: 1, cardId: "action-collect-dues-a", targets: [0] },
            { type: "payment.made", from: 0, to: 1, cardIds: ["money-3-a"], amount: 3 },
        ];
        const play = lastPlayOf(log);
        expect(play).toMatchObject({ seat: 1, cardId: "action-collect-dues-a", verb: "played" });
        wrap(<TablePiles deckCount={42} play={play} seats={payload().seats} youSeat={0} />);
        expect(screen.getByText("Deck · 42")).toBeInTheDocument();
        expect(screen.getByText(/played Collect Dues/)).toHaveTextContent(
            "Ava (bot) played Collect Dues"
        );
        expect(document.querySelector("[data-pile] [data-card-size='md']")).toBeTruthy();
    });

    it("ignores banked and laid cards, which go to the player's own box", () => {
        expect(lastPlayOf([{ type: "turn.started", seat: 0 }])).toBeNull();
        expect(
            lastPlayOf([
                { type: "card.banked", seat: 0, cardId: "money-3-a" },
                { type: "property.laid", seat: 0, cardId: "prop-harbor-lane-dockside-walk" },
            ])
        ).toBeNull();
    });

    it("leaves Storefronts and Skyscrapers on their set, not the discard pile", () => {
        const play = lastPlayOf([
            {
                type: "action.played",
                seat: 1,
                cardId: "action-collect-dues-a",
                action: "collectDues",
            },
            { type: "set.upgraded", seat: 0, setId: "s1", cardId: "action-skyscraper-a" },
            { type: "action.played", seat: 0, cardId: "action-skyscraper-a", action: "skyscraper" },
        ]);
        expect(play).toMatchObject({ seat: 1, cardId: "action-collect-dues-a" });
    });
});

describe("rent options", () => {
    const opponent = (seat: number) => ({
        seat,
        playerId: `p${seat}`,
        isBot: true,
        team: null,
        handCount: 3,
        bank: [],
        sets: [],
    });

    it("show what each player pays and the total", () => {
        const game = payload(
            {
                you: {
                    seat: 0,
                    hand: ["rent-harbor-lane-sky-terrace-a"],
                    rent: { "harbor-lane": 3 },
                },
                players: [opponent(0), opponent(1), opponent(2)],
            },
            [{ kind: "rent", cardId: "rent-harbor-lane-sky-terrace-a", district: "harbor-lane" }]
        );
        wrap(
            <Hand
                game={game}
                onIntent={vi.fn()}
                discarding={false}
                discardPicks={[]}
                onToggleDiscard={vi.fn()}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: "Twin Rent, 1M" }));
        const dialog = screen.getByRole("dialog");
        expect(dialog).toHaveTextContent("Each of 2 players pays you 3M, up to 6M in all.");
        expect(dialog).toHaveTextContent("+6M");
        expect(dialog).toHaveTextContent("3M × 2");
    });

    it("walks Citywide Rent through district, then player", () => {
        const onIntent = vi.fn();
        const game = payload(
            {
                you: {
                    seat: 0,
                    hand: ["rent-citywide-a"],
                    rent: { "harbor-lane": 3, "midnight-bay": 8 },
                },
                players: [opponent(0), opponent(1), opponent(2)],
            },
            [
                {
                    kind: "rent",
                    cardId: "rent-citywide-a",
                    district: "harbor-lane",
                    targetSeat: 1,
                },
                {
                    kind: "rent",
                    cardId: "rent-citywide-a",
                    district: "harbor-lane",
                    targetSeat: 2,
                },
                {
                    kind: "rent",
                    cardId: "rent-citywide-a",
                    district: "midnight-bay",
                    targetSeat: 1,
                },
                {
                    kind: "rent",
                    cardId: "rent-citywide-a",
                    district: "midnight-bay",
                    targetSeat: 2,
                },
            ]
        );
        wrap(
            <Hand
                game={game}
                onIntent={onIntent}
                discarding={false}
                discardPicks={[]}
                onToggleDiscard={vi.fn()}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: /Citywide Rent/ }));
        expect(screen.getByText("Choose which district to charge rent for.")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /Harbor Lane/ }));
        expect(screen.getByText(/Who pays Harbor Lane/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /Ava \(bot\)/ }));
        expect(onIntent).toHaveBeenCalledWith({
            kind: "rent",
            cardId: "rent-citywide-a",
            district: "harbor-lane",
            targetSeat: 1,
        });
    });
});

describe("targeted actions", () => {
    it("walk Swap Meet through their card, then the card you give", () => {
        const onIntent = vi.fn();
        const seat = (n: number, cardId: string) => ({
            seat: n,
            playerId: `p${n}`,
            isBot: n !== 0,
            team: null,
            handCount: 2,
            bank: [],
            sets: [
                {
                    id: `s${n}`,
                    district: "harbor-lane",
                    cards: [{ cardId, asDistrict: "harbor-lane" }],
                    storefront: null,
                    skyscraper: null,
                },
            ],
        });
        const swap = {
            kind: "action" as const,
            cardId: "action-swap-meet-a",
            targetSeat: 1,
            targetCardId: "prop-harbor-lane-dockside-walk",
            giveCardId: "wild-sky-terrace-harbor-lane-a",
        };
        const game = payload(
            {
                you: { seat: 0, hand: ["action-swap-meet-a"] },
                players: [
                    seat(0, "wild-sky-terrace-harbor-lane-a"),
                    seat(1, "prop-harbor-lane-dockside-walk"),
                ],
            },
            [swap, { kind: "bank", cardId: "action-swap-meet-a" }]
        );
        wrap(
            <Hand
                game={game}
                onIntent={onIntent}
                discarding={false}
                discardPicks={[]}
                onToggleDiscard={vi.fn()}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: "Swap Meet, 3M" }));
        expect(screen.getByText("Pick the card to take from Ava (bot).")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Pick Dockside Walk" }));
        expect(screen.getByText("Pick the property you give in exchange.")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Pick Twin Wild" }));
        expect(onIntent).toHaveBeenCalledWith(swap);
    });
});

describe("rent charged on you", () => {
    const charged = () =>
        payGame({
            prompts: [
                {
                    kind: "respond",
                    targetSeat: 0,
                    asSource: false,
                    vetoCardIds: ["action-veto-a"],
                    payment: { amountDue: 2, suggested: ["money-3-a"] },
                },
            ],
            pending: {
                id: "p1",
                sourceSeat: 1,
                cardIds: ["rent-harbor-lane-sky-terrace-a"],
                effect: { kind: "payment", reason: "rent", amount: 2 },
                targets: [
                    { seat: 0, vetoes: 0, awaiting: "target", status: "responding", amountDue: 2 },
                ],
            },
        });

    it("says how much rent, opens the charge card, and pays straight from the chooser", () => {
        const onIntent = vi.fn();
        wrap(<PromptBar game={charged()} onIntent={onIntent} discardPicks={[]} deadline={null} />);
        expect(
            screen.getByText("Ava (bot) charged you 2M rent with Twin Rent.")
        ).toBeInTheDocument();
        expect(screen.getByRole("dialog", { name: /Pay 2M/ })).toBeInTheDocument();
        expect(screen.getByRole("img", { name: /Twin Rent/ })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Pay 3M" }));
        expect(onIntent).toHaveBeenNthCalledWith(1, { kind: "respond", targetSeat: 0 });
        expect(onIntent).toHaveBeenNthCalledWith(2, { kind: "pay", cardIds: ["money-3-a"] });
    });

    it("just accepts when you have nothing to pay with, so no stale payment is sent", () => {
        const onIntent = vi.fn();
        const broke = charged();
        broke.view.prompts = [
            {
                kind: "respond",
                targetSeat: 0,
                asSource: false,
                vetoCardIds: ["action-veto-a"],
                payment: { amountDue: 2, suggested: [] },
            },
        ];
        wrap(<PromptBar game={broke} onIntent={onIntent} discardPicks={[]} deadline={null} />);
        fireEvent.click(screen.getByRole("button", { name: "Accept" }));
        expect(onIntent).toHaveBeenCalledTimes(1);
        expect(onIntent).toHaveBeenCalledWith({ kind: "respond", targetSeat: 0 });
    });

    it("still lets you play a Veto from the open pay sheet", () => {
        const onIntent = vi.fn();
        wrap(<PromptBar game={charged()} onIntent={onIntent} discardPicks={[]} deadline={null} />);
        expect(screen.getByRole("dialog", { name: /Pay 2M/ })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Play Veto" }));
        expect(onIntent).toHaveBeenCalledWith({
            kind: "respond",
            targetSeat: 0,
            vetoCardId: "action-veto-a",
        });
    });
});

describe("<Results />", () => {
    it("celebrates the winner's sets and sums up everyone else", () => {
        const player = (seat: number, sets: PublicPlayer["sets"]) => ({
            seat,
            playerId: `p${seat}`,
            isBot: seat !== 0,
            team: null,
            handCount: 0,
            bank: [],
            sets,
        });
        const harbor = {
            id: "s1",
            district: "harbor-lane",
            cards: [
                { cardId: "prop-harbor-lane-dockside-walk", asDistrict: "harbor-lane" },
                { cardId: "wild-sky-terrace-harbor-lane-a", asDistrict: "harbor-lane" },
            ],
            storefront: null,
            skyscraper: null,
        };
        wrap(
            <Results
                result={{
                    winnerSeats: [1],
                    reason: "goal",
                    standings: [
                        { seat: 1, netWorth: 40, completeSets: 3, bank: 18 },
                        { seat: 0, netWorth: 12, completeSets: 1, bank: 6 },
                    ],
                }}
                players={[player(0, []), player(1, [harbor])]}
                seats={payload().seats}
                goals={{ setsToWin: 3, cashToWin: 15 }}
                youSeat={0}
                isHost
                onPlayAgain={vi.fn()}
            />
        );
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ava (bot) wins!");
        expect(screen.queryByText("The sets that won it")).not.toBeInTheDocument();
        expect(screen.getByText("40M")).toBeInTheDocument();
        expect(screen.getByText("#2")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Play again" })).toBeInTheDocument();
    });
});

describe("steals aimed at you", () => {
    it("show which card Quick Grab is after", () => {
        const game = payGame({
            prompts: [{ kind: "respond", targetSeat: 0, asSource: false, vetoCardIds: [] }],
            pending: {
                id: "p2",
                sourceSeat: 1,
                cardIds: ["action-swap-meet-a"],
                effect: { kind: "quickGrab", cardId: "prop-harbor-lane-dockside-walk" },
                targets: [
                    { seat: 0, vetoes: 0, awaiting: "target", status: "responding", amountDue: 0 },
                ],
            },
        });
        wrap(<PromptBar game={game} onIntent={vi.fn()} discardPicks={[]} deadline={null} />);
        expect(
            screen.getByText("Ava (bot) played Swap Meet to take your Dockside Walk.")
        ).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Dockside Walk, 1M" })).toBeInTheDocument();
    });

    it("name the cards in the table log", () => {
        expect(
            eventLine(
                {
                    type: "cards.taken",
                    from: 0,
                    to: 1,
                    cardIds: ["prop-harbor-lane-dockside-walk"],
                },
                names,
                payload().seats
            )
        ).toBe("Ava (bot) took Dockside Walk from Felix");
    });
});

describe("<TeamBanner />", () => {
    const team = (seat: number, t: number): PublicPlayer => ({
        seat,
        playerId: `p${seat}`,
        isBot: seat > 0,
        team: t,
        handCount: 5,
        bank: [],
        sets: [],
    });
    const seats = ["Felix", "Ava", "Max", "Rio"].map((name, seat) => ({
        seat,
        playerId: `p${seat}`,
        name,
        image: null,
        isBot: seat > 0,
        away: false,
        connected: true,
    }));

    it("names your teammate and the other team at the start of a Teams match", () => {
        const game = {
            ...payload({ players: [team(0, 0), team(1, 1), team(2, 0), team(3, 1)] }),
            seats,
        };
        wrap(<TeamBanner game={game} />);
        expect(screen.getByRole("status")).toHaveTextContent("You and Max vs Ava and Rio");
    });

    it("stays hidden outside Teams", () => {
        wrap(<TeamBanner game={payload({ players: [] })} />);
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
});
