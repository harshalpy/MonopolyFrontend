"use client";

import { CardBack } from "../card-back";
import { CardFace } from "../card-face";
import { useCatalogue } from "../catalogue-context";
import type { SeatInfo, EngineEvent } from "../game-types";

const VERBS: Record<string, string> = {
    "action.played": "played",
    "rent.charged": "charged rent with",
    "veto.played": "played",
};
const UPGRADES = new Set(["storefront", "skyscraper"]);

const PILE_BACK = "w-20 tall:w-20";

const toDiscard = (event: EngineEvent) =>
    !(event.type === "action.played" && UPGRADES.has(String(event.action)));

export interface LastPlay {
    seat: number;
    cardId: string;
    verb: string;
    asDistrict: string | undefined;
}

export function lastPlayOf(log: readonly EngineEvent[]): LastPlay | null {
    for (let i = log.length - 1; i >= 0; i--) {
        const event = log[i];
        const verb = event && toDiscard(event) ? VERBS[event.type] : undefined;
        if (event && verb && typeof event.seat === "number" && typeof event.cardId === "string") {
            const asDistrict = typeof event.asDistrict === "string" ? event.asDistrict : undefined;
            return { seat: event.seat, cardId: event.cardId, verb, asDistrict };
        }
    }
    return null;
}

type TablePilesProps = {
    deckCount: number;
    play: LastPlay | null;
    seats: SeatInfo[];
    youSeat: number;
};

export function TablePiles({ deckCount, play, seats, youSeat }: TablePilesProps) {
    const { card } = useCatalogue();
    const who = (seat: number) =>
        seat === youSeat ? "You" : (seats[seat]?.name ?? `Seat ${seat}`);
    return (
        <div className="flex items-start gap-5">
            <figure className="grid justify-items-center gap-1.5">
                <div data-deck className="relative">
                    {deckCount > 0 ? (
                        <>
                            <CardBack
                                className={`absolute top-1.5 left-1.5 opacity-50 ${PILE_BACK}`}
                            />
                            <CardBack
                                className={`absolute top-0.5 left-0.5 opacity-75 ${PILE_BACK}`}
                            />
                            <CardBack className={`relative ${PILE_BACK}`} />
                        </>
                    ) : (
                        <EmptySlot />
                    )}
                </div>
                <figcaption className="text-[0.65rem] font-medium tracking-[0.12em] text-muted-foreground uppercase tabular-nums">
                    Deck · {deckCount}
                </figcaption>
            </figure>
            <figure className="grid w-28 justify-items-center gap-1.5">
                <div data-pile className="relative">
                    {play ? (
                        <CardFace
                            key={`${play.cardId}-${play.verb}`}
                            cardId={play.cardId}
                            asDistrict={play.asDistrict}
                            size="md"
                        />
                    ) : (
                        <EmptySlot />
                    )}
                </div>
                <figcaption className="line-clamp-2 text-center text-[0.65rem] leading-tight text-muted-foreground">
                    {play ? (
                        <>
                            <span className="font-semibold text-foreground">{who(play.seat)}</span>{" "}
                            {play.verb} {card(play.cardId)?.name ?? "a card"}
                        </>
                    ) : (
                        "No actions played yet"
                    )}
                </figcaption>
            </figure>
        </div>
    );
}

function EmptySlot() {
    return (
        <span
            className={`block aspect-[280/430] rounded-md border border-dashed border-white/15 ${PILE_BACK}`}
        />
    );
}
