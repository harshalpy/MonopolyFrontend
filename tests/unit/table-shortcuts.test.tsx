import { Hand } from "@/features/game/table/hand";
import { wrap, player, payload } from "./table-fixtures";
import type { Intent } from "@/features/game/game-types";
import { it, vi, expect, describe, beforeEach } from "vitest";
import { TargetFlow } from "@/features/game/table/target-flow";
import { TableScreen } from "@/features/game/table/table-screen";
import { act, screen, fireEvent, within } from "@testing-library/react";
import { shortcutFor, keysOwnedElsewhere } from "@/features/game/table/shortcuts";

const press = (key: string, init: KeyboardEventInit = {}) =>
    act(() => {
        fireEvent.keyDown(document.activeElement ?? document.body, { key, ...init });
    });

function renderHand(hand: string[], legal: Intent[]) {
    const onIntent = vi.fn<(intent: Intent) => void>();
    const game = payload({ you: { seat: 0, hand } }, legal);
    wrap(
        <Hand
            game={game}
            onIntent={onIntent}
            discarding={false}
            discardPicks={[]}
            onToggleDiscard={vi.fn()}
        />
    );
    return onIntent;
}

const cardButton = (name: RegExp) => screen.getByRole("button", { name });

describe("shortcutFor", () => {
    const key = (k: string, mods: Partial<KeyboardEvent> = {}) =>
        shortcutFor({ key: k, ctrlKey: false, metaKey: false, altKey: false, ...mods });

    it("maps the table hotkeys", () => {
        expect(key("3")).toEqual({ kind: "select", index: 2 });
        expect(key("B")).toEqual({ kind: "bank" });
        expect(key("l")).toEqual({ kind: "lay" });
        expect(key("u")).toEqual({ kind: "use" });
        expect(key("e")).toEqual({ kind: "endTurn" });
        expect(key(" ")).toEqual({ kind: "inspect" });
        expect(key("Escape")).toEqual({ kind: "cancel" });
        expect(key("?")).toEqual({ kind: "help" });
        expect(key("ArrowRight")).toEqual({ kind: "move", step: 1 });
    });

    it("leaves browser shortcuts and unknown keys alone", () => {
        expect(key("8")).toBeNull();
        expect(key("b", { ctrlKey: true })).toBeNull();
        expect(key("z", { metaKey: true })).toBeNull();
        expect(key("q")).toBeNull();
    });

    it("gives the keyboard to fields and open dialogs", () => {
        const input = document.createElement("input");
        const dialog = document.createElement("div");
        dialog.setAttribute("role", "dialog");
        const inside = document.createElement("button");
        dialog.append(inside);
        document.body.append(input, dialog);

        expect(keysOwnedElsewhere(input)).toBe(true);
        expect(keysOwnedElsewhere(inside)).toBe(true);
        expect(keysOwnedElsewhere(document.body)).toBe(false);
        input.remove();
        dialog.remove();
    });
});

describe("hand shortcuts", () => {
    it("selects a card with its number and banks it with B", () => {
        const onIntent = renderHand(
            ["prop-harbor-lane-dockside-walk", "money-3-a"],
            [{ kind: "bank", cardId: "money-3-a" }]
        );

        press("2");
        expect(cardButton(/Mynt note/)).toHaveFocus();
        press("b");
        expect(onIntent).toHaveBeenCalledWith({ kind: "bank", cardId: "money-3-a" });
    });

    it("lays a property with L and explains a key that doesn't fit", () => {
        const lay: Intent = {
            kind: "lay",
            cardId: "prop-harbor-lane-dockside-walk",
            asDistrict: "harbor-lane",
        };
        const onIntent = renderHand(["prop-harbor-lane-dockside-walk"], [lay]);

        press("1");
        press("b");
        expect(screen.getByRole("status")).toHaveTextContent("Dockside Walk can't be banked");
        press("l");
        expect(onIntent).toHaveBeenCalledWith(lay);
    });

    it("uses an untargeted action at once and opens the target picker for a targeted one", () => {
        const onIntent = renderHand(
            ["action-windfall-a", "action-collect-dues-a"],
            [
                { kind: "bank", cardId: "action-windfall-a" },
                { kind: "action", cardId: "action-windfall-a" },
                { kind: "bank", cardId: "action-collect-dues-a" },
                { kind: "action", cardId: "action-collect-dues-a", targetSeat: 1 },
            ]
        );

        press("1");
        press("u");
        expect(onIntent).toHaveBeenCalledWith({ kind: "action", cardId: "action-windfall-a" });

        press("ArrowRight");
        press("u");
        expect(screen.getByRole("dialog", { name: "Collect Dues" })).toBeInTheDocument();
        expect(onIntent).toHaveBeenCalledTimes(1);
    });

    it("inspects the selected card with Space, and Escape clears the selection", () => {
        renderHand(["money-3-a"], [{ kind: "bank", cardId: "money-3-a" }]);

        press("1");
        press(" ");
        const inspect = screen.getByRole("dialog", { name: "Mynt note" });
        expect(inspect).toHaveTextContent("Money · 3M");
        fireEvent.keyDown(inspect, { key: "Escape" });
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        press("Escape");
        expect(cardButton(/Mynt note/)).not.toHaveFocus();
    });

    it("ignores the keys while typing in a field", () => {
        const onIntent = renderHand(["money-3-a"], [{ kind: "bank", cardId: "money-3-a" }]);
        const field = document.createElement("input");
        document.body.append(field);
        field.focus();

        press("1");
        press("b");
        expect(onIntent).not.toHaveBeenCalled();
        field.remove();
    });
});

describe("table shortcuts", () => {
    beforeEach(() => {
        vi.stubGlobal(
            "matchMedia",
            vi.fn(() => ({
                matches: true,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            }))
        );
    });

    it("ends the turn with E and lists every shortcut behind ?", () => {
        const onIntent = vi.fn();
        wrap(
            <TableScreen
                code="ABC123"
                game={payload({}, [{ kind: "bank", cardId: "money-3-a" }, { kind: "endTurn" }])}
                log={[]}
                onIntent={onIntent}
                onBack={vi.fn()}
            />
        );

        press("e");
        expect(onIntent).toHaveBeenCalledWith({ kind: "endTurn" });

        press("?");
        const help = screen.getByRole("dialog");
        expect(within(help).getByText("Keyboard shortcuts")).toBeInTheDocument();
        expect(within(help).getByText("End your turn")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Keyboard shortcuts" })).toBeInTheDocument();
    });

    it("doesn't end someone else's turn", () => {
        const onIntent = vi.fn();
        wrap(
            <TableScreen
                code="ABC123"
                game={payload({ turn: { seat: 1, playsUsed: 0, number: 2, playsLeft: 3 } })}
                log={[]}
                onIntent={onIntent}
                onBack={vi.fn()}
            />
        );

        press("e");
        expect(onIntent).not.toHaveBeenCalled();
    });

    it("floats rent/wait notices above your bank without taking layout space", () => {
        wrap(
            <TableScreen
                code="ABC123"
                game={payload({
                    phase: "pending",
                    pending: {
                        id: "p",
                        sourceSeat: 0,
                        cardIds: ["action-collect-dues-a"],
                        effect: { kind: "payment" },
                        targets: [
                            {
                                seat: 1,
                                vetoes: 0,
                                awaiting: "target",
                                status: "paying",
                                amountDue: 0,
                            },
                        ],
                    },
                })}
                log={[]}
                onIntent={vi.fn()}
                onBack={vi.fn()}
            />
        );

        const notices = document.querySelector("[data-your-notices]");
        expect(notices).toBeInstanceOf(HTMLElement);
        expect(notices).toHaveClass("absolute", "bottom-full");
        const waiting = within(notices as HTMLElement).getByRole("status");
        expect(waiting).toHaveTextContent(/Waiting for/);
    });
});

describe("target picker keys", () => {
    const options = [
        { kind: "action" as const, cardId: "action-collect-dues-a", targetSeat: 1 },
        { kind: "action" as const, cardId: "action-collect-dues-a", targetSeat: 2 },
    ];

    it("walks the players with the arrow keys", () => {
        const onChoose = vi.fn();
        wrap(
            <TargetFlow
                options={options}
                players={[player(0), player(1), player(2)]}
                youSeat={0}
                seatName={(seat) => ["Felix", "Ava", "Max"][seat] ?? ""}
                onChoose={onChoose}
                onClose={vi.fn()}
            />
        );
        const ava = screen.getByRole("button", { name: /^Ava/ });
        const max = screen.getByRole("button", { name: /^Max/ });

        fireEvent.keyDown(ava, { key: "ArrowRight" });
        expect(ava).toHaveFocus();
        fireEvent.keyDown(ava, { key: "ArrowRight" });
        expect(max).toHaveFocus();
        fireEvent.keyDown(max, { key: "ArrowRight" });
        expect(ava).toHaveFocus();
    });

    it("steps back with Ctrl/Cmd + Z before the play is confirmed", () => {
        const takeOptions = [
            {
                kind: "action" as const,
                cardId: "action-collect-dues-a",
                targetSeat: 1,
                targetCardId: "prop-harbor-lane-dockside-walk",
            },
            {
                kind: "action" as const,
                cardId: "action-collect-dues-a",
                targetSeat: 2,
                targetCardId: "prop-harbor-lane-lantern-pier",
            },
        ];
        const set = (cardId: string) => ({
            id: `s-${cardId}`,
            district: "harbor-lane",
            cards: [{ cardId, asDistrict: "harbor-lane" }],
            storefront: null,
            skyscraper: null,
        });
        wrap(
            <TargetFlow
                options={takeOptions}
                players={[
                    player(0),
                    player(1, { sets: [set("prop-harbor-lane-dockside-walk")] }),
                    player(2, { sets: [set("prop-harbor-lane-lantern-pier")] }),
                ]}
                youSeat={0}
                seatName={(seat) => ["Felix", "Ava", "Max"][seat] ?? ""}
                onChoose={vi.fn()}
                onClose={vi.fn()}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: /^Ava/ }));
        const pick = screen.getByRole("button", { name: "Pick Dockside Walk" });
        fireEvent.keyDown(pick, { key: "z", ctrlKey: true });
        expect(screen.getByRole("button", { name: /^Max/ })).toBeInTheDocument();
    });
});
