"use client";

import { cn } from "@/lib/utils";
import { CardFace } from "../card-face";
import { useCatalogue } from "../catalogue-context";
import { GUIDE_GLOW, useGuide, GuidePointer } from "./guide";
import type { PropertySet, PublicPlayer } from "../game-types";
import { targetOf, guidedAction, type ActionIntent } from "./target-steps";

export function TargetStep({
    player,
    options,
    seatName,
    onPick,
}: {
    player: PublicPlayer;
    options: ActionIntent[];
    seatName: (seat: number) => string;
    onPick: (target: string) => void;
}) {
    const targets = new Set(options.map(targetOf));
    const wholeSets = options.some((o) => o.setId !== undefined);
    const sets = player.sets.filter((set) =>
        wholeSets ? targets.has(set.id) : set.cards.some((c) => targets.has(c.cardId))
    );
    return (
        <div className="grid gap-3">
            <p className="text-sm text-muted-foreground">
                {wholeSets
                    ? `Pick the full set to take from ${seatName(player.seat)}.`
                    : `Pick the card to take from ${seatName(player.seat)}.`}
            </p>
            <div className="flex flex-wrap gap-3">
                {sets.map((set) =>
                    wholeSets ? (
                        <SetBox key={set.id} set={set} onPick={() => onPick(set.id)} />
                    ) : (
                        <SetBox key={set.id} set={set} pickable={targets} onPickCard={onPick} />
                    )
                )}
            </div>
        </div>
    );
}

export function GiveStep({
    options,
    you,
    onPick,
}: {
    options: ActionIntent[];
    you: PublicPlayer | undefined;
    onPick: (cardId: string) => void;
}) {
    const gives = new Set(options.map((o) => o.giveCardId).filter((id): id is string => !!id));
    const sets = (you?.sets ?? []).filter((set) => set.cards.some((c) => gives.has(c.cardId)));
    return (
        <div className="grid gap-3">
            <p className="text-sm text-muted-foreground">Pick the property you give in exchange.</p>
            <div className="flex flex-wrap gap-3">
                {sets.map((set) => (
                    <SetBox key={set.id} set={set} pickable={gives} onPickCard={onPick} />
                ))}
            </div>
        </div>
    );
}

type SetBoxProps = {
    set: PropertySet;
    pickable?: Set<string | null>;
    onPick?: () => void;
    onPickCard?: (cardId: string) => void;
};

function SetBox({ set, pickable, onPick, onPickCard }: SetBoxProps) {
    const guided = guidedAction(useGuide()?.intent);
    const box =
        "grid content-start gap-2 rounded-2xl border border-white/10 bg-black/40 p-3 text-left";
    if (onPick) {
        return (
            <button
                type="button"
                data-option
                onClick={onPick}
                className={cn(
                    box,
                    "transition-all hover:border-gold/70 hover:bg-gold/[0.06] focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none",
                    guided?.setId === set.id && GUIDE_GLOW
                )}
            >
                <SetCards set={set} />
            </button>
        );
    }
    return (
        <div className={box}>
            <SetCards set={set} pickable={pickable} onPickCard={onPickCard} />
        </div>
    );
}

function SetCards({ set, pickable, onPickCard }: Omit<SetBoxProps, "onPick">) {
    const lookup = useCatalogue();
    const guided = guidedAction(useGuide()?.intent);
    const picks = new Set([guided?.targetCardId, guided?.giveCardId].filter(Boolean));
    return (
        <>
            <span className="text-sm font-medium">
                {lookup.districtName(set.district)}{" "}
                <span className="text-xs text-muted-foreground tabular-nums">
                    {set.cards.length}/{lookup.setSize(set.district)}
                </span>
            </span>
            <span className={cn("flex items-end", set.cards.length < 2 && "flex-wrap gap-2")}>
                {set.cards.map((c, i) => {
                    const stack = set.cards.length >= 2 && i > 0 ? "-ml-14" : undefined;
                    return onPickCard && pickable?.has(c.cardId) ? (
                        <button
                            key={c.cardId}
                            type="button"
                            data-option
                            onClick={() => onPickCard(c.cardId)}
                            aria-label={`Pick ${lookup.card(c.cardId)?.name ?? "card"}`}
                            className={cn(
                                "relative z-0 rounded-lg transition-all hover:z-10 hover:-translate-y-1 hover:drop-shadow-[0_0_16px_rgb(232_182_90/55%)] focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none",
                                stack,
                                picks.has(c.cardId) && cn("z-10 -translate-y-1", GUIDE_GLOW)
                            )}
                        >
                            {picks.has(c.cardId) ? (
                                <GuidePointer className="bottom-full mb-1" />
                            ) : null}
                            <CardFace
                                cardId={c.cardId}
                                asDistrict={c.asDistrict}
                                size="lg"
                                className="ring-1 ring-gold/50"
                            />
                        </button>
                    ) : (
                        <CardFace
                            key={c.cardId}
                            cardId={c.cardId}
                            asDistrict={c.asDistrict}
                            size="lg"
                            className={cn(stack, onPickCard && "opacity-40 saturate-50")}
                        />
                    );
                })}
            </span>
        </>
    );
}
