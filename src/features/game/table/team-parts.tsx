"use client";

import { useState } from "react";
import { CardFace } from "../card-face";
import type { GamePayload } from "../game-types";
import { HandshakeIcon, XIcon } from "lucide-react";

export function teammateOf(game: GamePayload): number | null {
    const you = game.view.players[game.view.you.seat];
    if (you?.team === null || you?.team === undefined) return null;
    return game.view.players.find((p) => p.seat !== you.seat && p.team === you.team)?.seat ?? null;
}

const nameOf = (game: GamePayload, seat: number) => game.seats[seat]?.name ?? `Seat ${seat + 1}`;

export function TeamBanner({ game }: { game: GamePayload }) {
    const [dismissed, setDismissed] = useState(false);
    const mate = teammateOf(game);
    const firstRound = game.view.turn.number < game.view.players.length;
    if (mate === null || dismissed || !firstRound) return null;
    const rivals = game.view.players
        .filter((p) => p.seat !== game.view.you.seat && p.seat !== mate)
        .map((p) => nameOf(game, p.seat));
    return (
        <div
            role="status"
            className="mx-auto flex w-full max-w-xl items-center gap-3 rounded-2xl border border-emerald/45 bg-emerald/10 px-4 py-2.5 text-sm shadow-[0_0_30px_-12px_rgb(79_174_138/70%)]"
        >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald/25 text-emerald">
                <HandshakeIcon className="size-5" aria-hidden="true" />
            </span>
            <p className="min-w-0 flex-1">
                <span className="block text-[0.65rem] font-semibold tracking-[0.18em] text-emerald uppercase">
                    Teams 2v2
                </span>
                <span className="font-semibold">You and {nameOf(game, mate)}</span>
                <span className="text-muted-foreground"> vs {rivals.join(" and ")}</span>
                <span className="block text-xs text-muted-foreground">
                    You can see each other&apos;s hands. Win together: either of you reaching the
                    goal wins for both.
                </span>
            </p>
            <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setDismissed(true)}
                className="shrink-0 text-muted-foreground hover:text-foreground"
            >
                <XIcon className="size-4" />
            </button>
        </div>
    );
}

export function TeammateHand({ cardIds }: { cardIds: string[] }) {
    return (
        <div className="grid gap-1">
            <p className="text-[0.6rem] font-medium tracking-[0.12em] text-emerald uppercase">
                Their hand · {cardIds.length}
            </p>
            {cardIds.length === 0 ? (
                <p className="text-xs text-muted-foreground">Empty</p>
            ) : (
                <ul
                    className="flex min-w-0 gap-1 overflow-x-auto pb-0.5"
                    aria-label="Teammate's hand"
                >
                    {cardIds.map((cardId) => (
                        <li key={cardId} className="shrink-0">
                            <CardFace cardId={cardId} size="sm" />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
