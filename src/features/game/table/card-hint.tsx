"use client";

import { LightbulbIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { GamePayload } from "../game-types";
import { useCatalogue } from "../catalogue-context";
import { GALLERY_CARDS } from "@/features/landing/cards/gallery-cards";

const KEY = "dealempire:card-hints";
const listeners = new Set<() => void>();

function readSeen(): string {
    try {
        return localStorage.getItem(KEY) ?? "[]";
    } catch {
        return "[]";
    }
}

function markSeen(art: string) {
    const seen = new Set(JSON.parse(readSeen()) as string[]);
    seen.add(art);
    try {
        localStorage.setItem(KEY, JSON.stringify([...seen]));
    } catch {}
    for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const USES = new Map(GALLERY_CARDS.map((card) => [card.art, card]));

export function firstNewCard(
    legal: GamePayload["legal"],
    artOf: (cardId: string) => string | undefined,
    seen: ReadonlySet<string>
) {
    for (const intent of legal) {
        if (intent.kind !== "action" && intent.kind !== "rent" && intent.kind !== "lay") continue;
        const art = artOf(intent.cardId);
        const card = art ? USES.get(art) : undefined;
        if (card && card.type !== "property" && !seen.has(card.art)) return card;
    }
    return null;
}

export function CardHint({ game }: { game: GamePayload }) {
    const lookup = useCatalogue();
    const raw = useSyncExternalStore(subscribe, readSeen, () => null);
    const myTurn = game.view.turn.seat === game.view.you.seat && game.view.phase === "playing";
    if (raw === null || !myTurn) return null;
    const card = firstNewCard(
        game.legal,
        (id) => lookup.card(id)?.art,
        new Set(JSON.parse(raw) as string[])
    );
    if (!card) return null;
    return (
        <div
            role="note"
            className="flex w-full items-center gap-3 rounded-xl border border-gold/35 bg-gold/[0.08] px-3 py-2 text-sm"
        >
            <LightbulbIcon className="size-4 shrink-0 text-gold" aria-hidden="true" />
            <p className="min-w-0 flex-1">
                <span className="font-semibold text-gold">{card.name}:</span> {card.use}
            </p>
            <Button
                size="sm"
                variant="ghost"
                className="h-7 shrink-0 rounded-lg px-2 text-xs"
                onClick={() => markSeen(card.art)}
            >
                Got it
            </Button>
        </div>
    );
}
