"use client";

import { cn } from "@/lib/utils";
import type { PublicPlayer } from "../game-types";
import { useCatalogue } from "../catalogue-context";
import { bankTotal, completeCount } from "./table-utils";
import { BotIcon, ChevronRightIcon } from "lucide-react";
import { GUIDE_GLOW, useGuide, GuideBadge } from "./guide";
import {
    unique,
    targetOf,
    STEP_LABELS,
    guidedAction,
    type ActionIntent,
    type TargetStepId,
} from "./target-steps";

export function Steps({ steps, current }: { steps: TargetStepId[]; current: TargetStepId }) {
    const index = steps.indexOf(current);
    return (
        <div className="flex items-center gap-2 text-xs">
            {steps.map((step, i) => (
                <span key={step} className="flex items-center gap-2">
                    {i > 0 ? (
                        <ChevronRightIcon className="size-3 text-muted-foreground/50" />
                    ) : null}
                    <span
                        className={cn(
                            "flex items-center gap-1.5 font-medium",
                            i === index
                                ? "text-gold"
                                : i < index
                                  ? "text-foreground/80"
                                  : "text-muted-foreground/60"
                        )}
                    >
                        <span
                            className={cn(
                                "grid size-5 place-items-center rounded-full text-[0.65rem] ring-1",
                                i === index ? "bg-gold text-[#1b1206] ring-gold" : "ring-white/15"
                            )}
                        >
                            {i + 1}
                        </span>
                        {STEP_LABELS[step]}
                    </span>
                </span>
            ))}
        </div>
    );
}

export function PlayerStep({
    seats,
    options,
    players,
    seatName,
    onPick,
}: {
    seats: number[];
    options: ActionIntent[];
    players: PublicPlayer[];
    seatName: (seat: number) => string;
    onPick: (seat: number) => void;
}) {
    const lookup = useCatalogue();
    const guided = guidedAction(useGuide()?.intent);
    return (
        <div className="grid gap-2.5 sm:grid-cols-2">
            {seats.map((seat) => {
                const player = players.find((p) => p.seat === seat);
                const count = unique(
                    options.filter((o) => o.targetSeat === seat).map(targetOf)
                ).length;
                return (
                    <button
                        key={seat}
                        type="button"
                        data-option
                        onClick={() => onPick(seat)}
                        className={cn(
                            "group flex items-center gap-3 rounded-2xl border border-gold/30 bg-linear-to-r from-gold/12 to-gold/[0.03] p-3 text-left transition-all hover:border-gold/70 hover:from-gold/22 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none",
                            guided?.targetSeat === seat && GUIDE_GLOW
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-lg font-semibold ring-2 ring-white/15"
                        >
                            {player?.isBot ? (
                                <BotIcon className="size-5" />
                            ) : (
                                seatName(seat).slice(0, 1)
                            )}
                        </span>
                        <span className="grid min-w-0 flex-1 gap-0.5">
                            <span className="truncate font-semibold">{seatName(seat)}</span>
                            <span className="text-xs text-muted-foreground">
                                {player
                                    ? `${completeCount(lookup, player.sets)} sets · ${bankTotal(lookup, player.bank)}M bank`
                                    : ""}
                                {count > 1 ? ` · ${count} to choose from` : ""}
                            </span>
                        </span>
                        {guided?.targetSeat === seat ? <GuideBadge /> : null}
                        <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </button>
                );
            })}
        </div>
    );
}
