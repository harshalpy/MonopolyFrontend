"use client";

import { CardFace } from "../card-face";
import { eventLine } from "../intent-label";
import { useEffect, useState } from "react";
import { useCatalogue } from "../catalogue-context";
import type { SeatInfo, EngineEvent } from "../game-types";
import { HandCoinsIcon, ShieldIcon, SwordsIcon } from "lucide-react";

const HOLD_MS = 6_000;

export type YouNoticeItem = {
    key: string;
    text: string;
    cardIds: string[];
    kind: "got" | "lost" | "other";
};

export function useYouNotice(
    log: EngineEvent[],
    seats: SeatInfo[],
    youSeat: number
): YouNoticeItem | null {
    const { card, districtName } = useCatalogue();
    const names = { card, districtName, seatName: (s: number) => seats[s]?.name ?? `Seat ${s}` };
    const latest = latestForYou(log, youSeat, names, seats);
    const [dismissedKey, setDismissedKey] = useState<string | null>(null);
    const latestKey = latest?.key ?? null;

    useEffect(() => {
        if (!latestKey) return;
        const id = window.setTimeout(() => setDismissedKey(latestKey), HOLD_MS);
        return () => window.clearTimeout(id);
    }, [latestKey]);

    return latest && latest.key !== dismissedKey ? latest : null;
}

export function YouNotice({ notice }: { notice: YouNoticeItem }) {
    const Icon =
        notice.kind === "got" ? HandCoinsIcon : notice.kind === "lost" ? SwordsIcon : ShieldIcon;
    return (
        <div
            role="status"
            className="flex w-full items-center gap-3 rounded-2xl border border-gold/40 bg-black/70 px-3.5 py-2.5 shadow-[0_0_24px_rgb(232_182_90/12%)] backdrop-blur-md"
        >
            <div className="flex min-w-0 flex-1 items-start gap-2.5">
                <Icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
                <p className="min-w-0 text-sm leading-snug font-medium">{notice.text}</p>
            </div>
            {notice.cardIds.length > 0 ? (
                <div className="flex shrink-0 items-center gap-1.5">
                    {notice.cardIds.map((id) => (
                        <CardFace key={`${notice.key}-${id}`} cardId={id} size="xs" />
                    ))}
                </div>
            ) : null}
        </div>
    );
}

type Names = {
    card: (id: string) => { name: string; value: number } | undefined;
    districtName: (id: string) => string;
    seatName: (seat: number) => string;
};

function latestForYou(
    log: EngineEvent[],
    youSeat: number,
    names: Names,
    seats: SeatInfo[]
): YouNoticeItem | null {
    for (let i = log.length - 1; i >= 0; i--) {
        const event = log[i];
        if (!event || !isAboutYou(event, youSeat)) continue;
        const text = eventLine(event, names, seats, youSeat);
        if (!text) continue;
        return {
            key: JSON.stringify(event),
            text,
            cardIds: cardIdsOf(event),
            kind: kindOf(event, youSeat),
        };
    }
    return null;
}

function isAboutYou(event: EngineEvent, you: number) {
    if (event.type === "payment.made") return event.to === you || event.from === you;
    if (event.type === "cards.taken") return event.to === you || event.from === you;
    if (event.type === "cards.swapped") return event.seatA === you || event.seatB === you;
    if (event.type === "veto.played")
        return event.seat === you || event.targetSeat === you || event.sourceSeat === you;
    return false;
}

function kindOf(event: EngineEvent, you: number): YouNoticeItem["kind"] {
    if (event.type === "payment.made" && event.to === you) return "got";
    if (event.type === "cards.taken" && event.to === you) return "got";
    if (event.type === "cards.taken" && event.from === you) return "lost";
    if (event.type === "payment.made" && event.from === you) return "lost";
    return "other";
}

function cardIdsOf(event: EngineEvent): string[] {
    if (Array.isArray(event.cardIds)) return event.cardIds.map(String);
    if (event.type === "cards.swapped")
        return [String(event.cardA), String(event.cardB)].filter(Boolean);
    if (event.type === "veto.played" && event.cardId) return [String(event.cardId)];
    return [];
}
