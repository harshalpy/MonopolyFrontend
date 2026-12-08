"use client";

import { cn } from "@/lib/utils";
import { PlayDialog } from "./play-dialog";
import { CardInspect } from "./card-inspect";
import { useHandKeys } from "./use-hand-keys";
import { preloadDeckArts } from "@/lib/deck-art";
import { useCatalogue } from "../catalogue-context";
import { CardFace, CARD_FACE_WIDTH } from "../card-face";
import type { Intent, GamePayload } from "../game-types";
import { useGuide, guideState, guidesCard, GuidePointer, GUIDE_CARD_GLOW } from "./guide";
import { useRef, useMemo, useState, useEffect, useLayoutEffect, useSyncExternalStore } from "react";

type HandProps = {
    game: GamePayload;
    onIntent: (intent: Intent) => void;
    discarding: boolean;
    discardPicks: string[];
    onToggleDiscard: (cardId: string) => void;
};

const NO_OPTIONS: Intent[] = [];
const HAND_GAP_PX = 10;
const ROOMY = "(min-width: 1536px) and (min-height: 880px)";

function subscribeRoomy(onChange: () => void) {
    if (typeof window.matchMedia !== "function") return () => undefined;
    const query = window.matchMedia(ROOMY);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function useHandSize() {
    const roomy = useSyncExternalStore(
        subscribeRoomy,
        () => typeof window.matchMedia === "function" && window.matchMedia(ROOMY).matches,
        () => false
    );
    return roomy ? "xl" : "lg";
}

function payerCount(game: GamePayload) {
    const { players, you } = game.view;
    const team = players[you.seat]?.team ?? null;
    return players.filter((p) => p.seat !== you.seat && (team === null || p.team !== team)).length;
}

function optionsByCard(legal: Intent[]) {
    const byCard = new Map<string, Intent[]>();
    for (const intent of legal) {
        if (!("cardId" in intent)) continue;
        byCard.set(intent.cardId, [...(byCard.get(intent.cardId) ?? []), intent]);
    }
    return byCard;
}

function cardStep(count: number, rowWidth: number, cardW: number) {
    if (count <= 1) return cardW;
    const natural = count * cardW + (count - 1) * HAND_GAP_PX;
    if (rowWidth <= 0 || natural <= rowWidth) return cardW + HAND_GAP_PX;
    return (rowWidth - cardW) / (count - 1);
}

function trackWidthFor(count: number, step: number, cardW: number) {
    if (count <= 0) return 0;
    if (count === 1) return cardW;
    return cardW + step * (count - 1);
}

export function Hand({ game, onIntent, discarding, discardPicks, onToggleDiscard }: HandProps) {
    const { card } = useCatalogue();
    const guide = useGuide();
    const rowRef = useRef<HTMLDivElement>(null);
    const [rowWidth, setRowWidth] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const byCard = useMemo(() => optionsByCard(game.legal), [game.legal]);
    const optionsFor = (cardId: string) => byCard.get(cardId) ?? NO_OPTIONS;
    const hand = game.view.you.hand;
    const count = hand.length;
    const size = useHandSize();
    const cardW = CARD_FACE_WIDTH[size];
    const step = cardStep(count, rowWidth, cardW);
    const trackWidth = trackWidthFor(count, step, cardW);
    const openPick = picked !== null && optionsFor(picked).length > 0 ? picked : null;

    useEffect(() => {
        preloadDeckArts(
            hand.flatMap((id) => {
                const art = card(id)?.art;
                return art ? [art] : [];
            })
        );
    }, [hand, card]);

    useLayoutEffect(() => {
        const el = rowRef.current;
        if (!el) return;
        const sync = () => setRowWidth(el.clientWidth);
        sync();
        if (typeof ResizeObserver === "undefined") return;
        const ro = new ResizeObserver(sync);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const keys = useHandKeys({
        hand,
        optionsFor,
        nameOf: (cardId) => card(cardId)?.name ?? "This card",
        choose,
        openChoices: setPicked,
        onIntent,
    });

    function choose(cardId: string) {
        if (discarding) {
            onToggleDiscard(cardId);
            return;
        }
        const options = optionsFor(cardId);
        const only = options.length === 1 ? options[0] : undefined;
        const simple = card(cardId)?.type === "money" || only?.kind === "lay";
        if (only && simple) onIntent(only);
        else if (options.length > 0) setPicked(cardId);
    }

    return (
        <>
            {keys.notice ? (
                <p role="status" className="text-center text-xs text-muted-foreground">
                    {keys.notice}
                </p>
            ) : null}
            <div ref={rowRef} className="flex w-full justify-center px-1">
                <ul
                    aria-label="Your hand"
                    className={cn(
                        "relative m-0 min-h-[12.5rem] list-none p-0 tall:min-h-[14.5rem]",
                        size === "xl" && "tall:min-h-[16.5rem]"
                    )}
                    style={{ width: trackWidth || "100%" }}
                >
                    {hand.map((cardId, index) => (
                        <HandCard
                            key={cardId}
                            cardId={cardId}
                            left={index * step}
                            width={cardW}
                            size={size}
                            zIndex={index + 1}
                            playable={discarding || optionsFor(cardId).length > 0}
                            selected={discarding && discardPicks.includes(cardId)}
                            focused={keys.selected === cardId}
                            discarding={discarding}
                            guided={guideState(guide, (g) => guidesCard(g, cardId))}
                            onChoose={() => choose(cardId)}
                        />
                    ))}
                </ul>
            </div>
            <PlayDialog
                cardId={openPick}
                options={openPick ? optionsFor(openPick) : []}
                seats={game.seats}
                players={game.view.players}
                youSeat={game.view.you.seat}
                rent={game.view.you.rent ?? {}}
                payers={payerCount(game)}
                onClose={() => setPicked(null)}
                onChoose={(intent) => {
                    setPicked(null);
                    onIntent(intent);
                }}
            />
            <CardInspect cardId={keys.inspectId} onClose={keys.closeInspect} />
        </>
    );
}

type HandCardProps = {
    cardId: string;
    left: number;
    width: number;
    size: "lg" | "xl";
    zIndex: number;
    playable: boolean;
    selected: boolean;
    focused: boolean;
    discarding: boolean;
    guided: "on" | "off" | null;
    onChoose: () => void;
};

function HandCard({
    cardId,
    left,
    width,
    size,
    zIndex,
    playable,
    selected,
    focused,
    discarding,
    guided,
    onChoose,
}: HandCardProps) {
    return (
        <li
            data-hand-card={cardId}
            className="absolute bottom-1 hover:z-20 focus-within:z-20"
            style={{ left, zIndex: guided === "on" ? 30 : zIndex, width }}
        >
            {guided === "on" ? <GuidePointer className="bottom-full mb-9" /> : null}
            <button
                type="button"
                onClick={onChoose}
                disabled={!playable}
                aria-pressed={discarding ? selected : undefined}
                aria-label={playable ? undefined : "Can't be played right now"}
                className={cn(
                    "group/card block w-full border-0 bg-transparent p-0 transition-transform duration-200 focus-visible:outline-none",
                    playable
                        ? "-translate-y-3 cursor-pointer hover:-translate-y-5 focus-visible:-translate-y-5"
                        : "cursor-default",
                    (selected || focused) && "-translate-y-5",
                    guided === "on" && "-translate-y-8 scale-105 hover:-translate-y-9",
                    guided === "off" && "opacity-45 saturate-50"
                )}
            >
                <CardFace
                    cardId={cardId}
                    size={size}
                    selected={selected}
                    priority
                    className={cn(
                        "rounded-lg group-focus-visible/card:outline-2 group-focus-visible/card:outline-offset-2 group-focus-visible/card:outline-gold",
                        focused && "outline-2 outline-offset-2 outline-gold",
                        guided === "on" && GUIDE_CARD_GLOW
                    )}
                />
            </button>
        </li>
    );
}
