import type { Intent, SeatInfo, EngineEvent } from "./game-types";

interface Names {
    card: (id: string) => { name: string; value: number } | undefined;
    districtName: (id: string) => string;
    seatName: (seat: number) => string;
    setName?: (setId: string) => string;
}

const cardName = (names: Names, id: string | undefined) =>
    id ? (names.card(id)?.name ?? id) : "a card";

function rentLabel(intent: Extract<Intent, { kind: "rent" }>, names: Names) {
    const surge = intent.surgeCardIds?.length ? ` ×${2 ** intent.surgeCardIds.length}` : "";
    const who = intent.targetSeat === undefined ? "everyone" : names.seatName(intent.targetSeat);
    return `Charge ${names.districtName(intent.district)} rent${surge} to ${who}`;
}

function actionLabel(intent: Extract<Intent, { kind: "action" }>, names: Names) {
    const target = intent.targetSeat === undefined ? "" : ` · ${names.seatName(intent.targetSeat)}`;
    if (intent.targetCardId && intent.giveCardId)
        return `Swap for ${cardName(names, intent.targetCardId)}${target}`;
    if (intent.targetCardId) return `Take ${cardName(names, intent.targetCardId)}${target}`;
    if (intent.setId)
        return intent.targetSeat === undefined ? "Upgrade a full set" : `Take a full set${target}`;
    return `Play ${cardName(names, intent.cardId)}${target}`;
}

const setLabel = (names: Names, setId: string | undefined) =>
    setId ? (names.setName?.(setId) ?? "a full set") : "a full set";

function placeLabel(intent: Extract<Intent, { kind: "place" }>, names: Names) {
    if (intent.asDistrict) return `Lay as ${names.districtName(intent.asDistrict)}`;
    return `Put on ${setLabel(names, intent.setId)}`;
}

const SIMPLE: Record<"pay" | "discard" | "endTurn", string> = {
    pay: "Pay",
    discard: "Discard",
    endTurn: "End turn",
};

function respondLabel(intent: Extract<Intent, { kind: "respond" }>) {
    return intent.vetoCardId ? "Veto it" : "Accept";
}

export function intentLabel(intent: Intent, names: Names): string {
    switch (intent.kind) {
        case "bank":
            return `Bank as ${names.card(intent.cardId)?.value ?? 0}M`;
        case "lay":
            return `Lay in ${names.districtName(intent.asDistrict)}`;
        case "place":
            return placeLabel(intent, names);
        case "moveWild":
            return `Move to ${names.districtName(intent.asDistrict)}`;
        case "moveUpgrade":
            return `Move to ${setLabel(names, intent.setId)}`;
        case "bankUpgrade":
            return "Move to Bank";
        case "rent":
            return rentLabel(intent, names);
        case "action":
            return actionLabel(intent, names);
        case "respond":
            return respondLabel(intent);
        default:
            return SIMPLE[intent.kind];
    }
}

function cardList(names: Names, ids: unknown) {
    const list = Array.isArray(ids) ? ids.map((id) => cardName(names, String(id))) : [];
    if (list.length === 0) return "cards";
    if (list.length <= 2) return list.join(" and ");
    return `${list.slice(0, 2).join(", ")} and ${list.length - 2} more`;
}

type Who = (seat: unknown) => string;
type Line = (event: EngineEvent, who: Who, names: Names) => string;

const card = (names: Names, id: unknown) => cardName(names, String(id));

const LINES: Record<string, Line> = {
    "turn.started": (e, who) => `${who(e.seat)}'s turn`,
    "card.banked": (e, who, n) => `${who(e.seat)} banked ${card(n, e.cardId)}`,
    "property.laid": (e, who, n) => `${who(e.seat)} laid ${card(n, e.cardId)}`,
    "wild.moved": (e, who, n) =>
        `${who(e.seat)} moved ${card(n, e.cardId)} to ${n.districtName(String(e.asDistrict))}`,
    "bank.placed": (e, who, n) =>
        typeof e.asDistrict === "string"
            ? `${who(e.seat)} laid ${card(n, e.cardId)} from the bank as ${n.districtName(e.asDistrict)}`
            : `${who(e.seat)} put ${card(n, e.cardId)} from the bank on a full set`,
    "upgrade.moved": (e, who, n) => `${who(e.seat)} moved ${card(n, e.cardId)} to another set`,
    "upgrade.banked": (e, who, n) => `${who(e.seat)} moved ${card(n, e.cardId)} to the bank`,
    "action.played": (e, who, n) => `${who(e.seat)} played ${card(n, e.cardId)}`,
    "rent.charged": (e, who) => `${who(e.seat)} charged ${String(e.amount)}M rent`,
    "veto.played": (e, who) => `${who(e.seat)} played a Veto`,
    "payment.made": (e, who, n) => paymentLine(e, who, n),
    "cards.taken": (e, who, n) => `${who(e.to)} took ${cardList(n, e.cardIds)} from ${who(e.from)}`,
    "cards.swapped": (e, who, n) =>
        `${who(e.seatA)} swapped ${card(n, e.cardA)} for ${who(e.seatB)}'s ${card(n, e.cardB)}`,
    "turn.outOfPlays": (e, who) => `${who(e.seat)} used all 3 plays`,
    "deck.reshuffled": () => "The deck was reshuffled",
    "match.won": () => "The match is over",
};

function paymentLine(event: EngineEvent, who: Who, names: Names, youSeat?: number) {
    const paid = Number(event.amount);
    const due = Number(event.due ?? paid);
    const from = who(event.from);
    const to = who(event.to);
    if (paid === 0 && due > 0) return `${from} doesn't have ${due}M`;
    const ids = Array.isArray(event.cardIds) ? event.cardIds : [];
    const what = ids.length > 0 ? `${cardList(names, ids)} (${paid}M)` : `${paid}M`;
    if (youSeat !== undefined && event.to === youSeat) return `You received ${what} from ${from}`;
    if (youSeat !== undefined && event.from === youSeat) return `You paid ${to} ${what}`;
    return `${to} received ${what} from ${from}`;
}

export function eventLine(
    event: EngineEvent,
    names: Names,
    seats: SeatInfo[],
    youSeat?: number
): string | null {
    const who: Who = (seat) =>
        typeof seat === "number" ? (seats[seat]?.name ?? `Seat ${seat}`) : "Someone";
    if (event.type === "payment.made") return paymentLine(event, who, names, youSeat);
    if (event.type === "veto.played" && youSeat !== undefined && event.sourceSeat === youSeat)
        return `${who(event.seat)} played a Veto on your action`;
    return LINES[event.type]?.(event, who, names) ?? null;
}
