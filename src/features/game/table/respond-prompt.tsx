"use client";

import { Bar } from "./prompt-shell";
import { CardFace } from "../card-face";
import { PayDialog } from "./pay-dialog";
import { RespondActions } from "./respond-actions";
import { useCatalogue } from "../catalogue-context";
import { ShieldIcon, ArrowLeftRightIcon } from "lucide-react";
import type { Intent, Prompt, GamePayload } from "../game-types";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type RespondProps = {
    game: GamePayload;
    prompt: Extract<Prompt, { kind: "respond" }>;
    onIntent: (intent: Intent) => void;
    onSettled: () => void;
    timer: ReactNode;
};

type Lookup = ReturnType<typeof useCatalogue>;

function stakesOf(game: GamePayload, lookup: Lookup) {
    const effect = game.view.pending?.effect;
    const nameOf = (id: string | undefined) =>
        id ? (lookup.card(id)?.name ?? "a property") : "a property";
    if (effect?.kind === "quickGrab")
        return { phrase: `to take your ${nameOf(effect.cardId)}`, cards: [effect.cardId] };
    if (effect?.kind === "swapMeet")
        return { phrase: "swap", cards: [effect.takeCardId, effect.giveCardId] };
    if (effect?.kind === "hostileTakeover") {
        const me = game.view.players[game.view.you.seat];
        const set = me?.sets.find((s) => s.id === effect.setId);
        const district = set ? lookup.districtName(set.district) : "a";
        return {
            phrase: `to take your full ${district} set`,
            cards: set?.cards.map((c) => c.cardId) ?? [],
        };
    }
    return { phrase: "on you", cards: [] };
}

function respondText(
    game: GamePayload,
    prompt: RespondProps["prompt"],
    played: string,
    lookup: Lookup
) {
    const name = (seat: number) => game.seats[seat]?.name ?? `Seat ${seat}`;
    const pending = game.view.pending;
    if (prompt.asSource) return `${name(prompt.targetSeat)} played a Veto. Counter it?`;
    const source = name(pending?.sourceSeat ?? 0);
    const effect = pending?.effect;
    if (effect?.kind === "swapMeet") return "Swap";
    const owed = prompt.payment?.amountDue;
    if (owed === undefined) return `${source} played ${played} ${stakesOf(game, lookup).phrase}.`;
    if (effect?.reason === "rent") return `${source} charged you ${owed}M rent with ${played}.`;
    return `${source} played ${played}: you owe ${owed}M.`;
}

function useAutoAcceptVeto(
    active: boolean,
    key: string,
    targetSeat: number,
    onIntent: (intent: Intent) => void
) {
    const sent = useRef<string | null>(null);
    useEffect(() => {
        if (!active || sent.current === key) return;
        sent.current = key;
        onIntent({ kind: "respond", targetSeat });
    }, [active, key, onIntent, targetSeat]);
}

export function RespondPrompt({ game, prompt, onIntent, onSettled, timer }: RespondProps) {
    const lookup = useCatalogue();
    const veto = prompt.vetoCardIds[0];
    const noCounter = prompt.asSource && !veto;
    useAutoAcceptVeto(
        noCounter,
        `${game.view.pending?.id ?? ""}:${prompt.targetSeat}:let`,
        prompt.targetSeat,
        onIntent
    );
    if (noCounter) {
        const who = game.seats[prompt.targetSeat]?.name ?? `Seat ${prompt.targetSeat}`;
        return (
            <Bar
                icon={<ShieldIcon className="text-gold" />}
                text={`${who} played a Veto.`}
                timer={timer}
            />
        );
    }
    return (
        <RespondChoices
            game={game}
            prompt={prompt}
            onIntent={onIntent}
            onSettled={onSettled}
            timer={timer}
            lookup={lookup}
            veto={veto}
        />
    );
}

function stakeCardIds(
    game: GamePayload,
    prompt: RespondProps["prompt"],
    lookup: Lookup
): (string | undefined)[] {
    if (prompt.asSource) return [];
    const stakes = stakesOf(game, lookup).cards;
    if (stakes.length > 0) return stakes;
    return game.view.pending?.cardIds ?? [];
}

function RespondChoices({
    game,
    prompt,
    onIntent,
    onSettled,
    timer,
    lookup,
    veto,
}: RespondProps & { lookup: Lookup; veto: string | undefined }) {
    const playedCards = game.view.pending?.cardIds ?? [];
    const payment = prompt.payment?.suggested.length ? prompt.payment : undefined;
    // Open the pay sheet immediately for dues/rent so the charge and card aren't only in the bar.
    const [choosing, setChoosing] = useState(payment !== undefined);
    const firstCard = playedCards[0];
    const played = firstCard ? (lookup.card(firstCard)?.name ?? "an action") : "an action";
    const accept: Intent = { kind: "respond", targetSeat: prompt.targetSeat };
    const playVeto = veto ? () => onIntent({ ...accept, vetoCardId: veto }) : undefined;
    const acceptOrPay = () => (payment ? setChoosing(true) : onIntent(accept));
    return (
        <>
            <Bar
                icon={<ShieldIcon className="text-gold" />}
                text={respondText(game, prompt, played, lookup)}
                timer={timer}
            >
                <StakeCards
                    cardIds={stakeCardIds(game, prompt, lookup)}
                    swap={game.view.pending?.effect.kind === "swapMeet"}
                />
                <RespondActions
                    asSource={prompt.asSource}
                    pays={payment !== undefined}
                    onAccept={acceptOrPay}
                    onVeto={playVeto}
                />
            </Bar>
            {payment ? (
                <RespondPaySheet
                    open={choosing}
                    onOpenChange={setChoosing}
                    game={game}
                    payment={payment}
                    playedCardId={firstCard}
                    onVeto={playVeto}
                    onSettled={onSettled}
                    onAccept={() => onIntent(accept)}
                    onPay={(cardIds) => onIntent({ kind: "pay", cardIds })}
                />
            ) : null}
        </>
    );
}

function RespondPaySheet({
    open,
    onOpenChange,
    game,
    payment,
    playedCardId,
    onVeto,
    onSettled,
    onAccept,
    onPay,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    game: GamePayload;
    payment: NonNullable<RespondProps["prompt"]["payment"]>;
    playedCardId: string | undefined;
    onVeto: (() => void) | undefined;
    onSettled: () => void;
    onAccept: () => void;
    onPay: (cardIds: string[]) => void;
}) {
    return (
        <PayDialog
            open={open}
            onOpenChange={onOpenChange}
            game={game}
            prompt={{ kind: "pay", ...payment }}
            onVeto={onVeto}
            playedCardId={playedCardId}
            onPay={(cardIds) => {
                onOpenChange(false);
                onSettled();
                onAccept();
                if (cardIds.length > 0) onPay(cardIds);
            }}
        />
    );
}

function StakeCards({ cardIds, swap }: { cardIds: (string | undefined)[]; swap: boolean }) {
    const ids = cardIds.filter((id): id is string => id !== undefined);
    if (ids.length === 0) return null;
    return (
        <div className="flex items-end gap-1">
            {ids.map((id, i) => (
                <span key={id} className="flex items-end gap-1">
                    {swap && i === 1 ? (
                        <ArrowLeftRightIcon className="mb-4 size-3.5 text-gold" aria-label="for" />
                    ) : null}
                    <CardFace cardId={id} size="sm" />
                </span>
            ))}
        </div>
    );
}
