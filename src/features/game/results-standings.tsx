"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { PlayerAvatar } from "@/components/player-avatar";
import { CrownIcon, ChevronRightIcon } from "lucide-react";
import type { SeatInfo, SeatView, MatchResult } from "./game-types";

export type Standing = MatchResult["standings"][number];

export function WinnerBlock({
    standing,
    seat,
    name,
    you,
    goals,
    action,
    onOpen,
}: {
    standing: Standing;
    seat: SeatInfo | undefined;
    name: string;
    you: boolean;
    goals: SeatView["goals"];
    action: ReactNode;
    onOpen?: () => void;
}) {
    return (
        <div
            className={cn(
                "animate-pop flex items-center gap-3",
                onOpen && "rounded-xl border border-gold/35 bg-black/40 px-3 py-2.5"
            )}
        >
            <Avatar name={name} image={seat?.image ?? null} bot={seat?.isBot ?? false} crown />
            <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-[0.65rem] font-semibold tracking-[0.22em] text-gold uppercase">
                    Winner{you ? " · you" : ""}
                </span>
                <span className="truncate text-xl font-semibold tracking-tight">{name}</span>
                <p className="text-sm tabular-nums">
                    <span className="font-semibold text-gold">{standing.netWorth}M</span>
                    <span className="text-muted-foreground">
                        {" "}
                        · {standing.bank}M bank · {standing.completeSets}/{goals.setsToWin} sets
                    </span>
                </p>
            </div>
            {action}
            {onOpen ? <OpenDetailsButton name={name} onOpen={onOpen} /> : null}
        </div>
    );
}

export function StandingChip({
    rank,
    standing,
    seat,
    name,
    you,
    goals,
    action,
    onOpen,
}: {
    rank: number;
    standing: Standing;
    seat: SeatInfo | undefined;
    name: string;
    you: boolean;
    goals: SeatView["goals"];
    action: ReactNode;
    onOpen?: () => void;
}) {
    return (
        <li
            className={cn(
                "flex items-center gap-2.5 rounded-xl border bg-black/40 px-3 py-2",
                you ? "border-gold/40" : "border-white/10"
            )}
        >
            <span className="text-sm font-semibold text-muted-foreground tabular-nums">
                #{rank}
            </span>
            <Avatar name={name} image={seat?.image ?? null} bot={seat?.isBot ?? false} small />
            <span className="grid min-w-0 flex-1">
                <span className="truncate text-sm font-medium">
                    {name}
                    {you ? " (you)" : ""}
                </span>
                <span className="text-[0.7rem] text-muted-foreground tabular-nums">
                    {standing.netWorth}M · {standing.completeSets}/{goals.setsToWin} sets
                </span>
            </span>
            {action}
            {onOpen ? <OpenDetailsButton name={name} onOpen={onOpen} /> : null}
        </li>
    );
}

function OpenDetailsButton({ name, onOpen }: { name: string; onOpen: () => void }) {
    return (
        <button
            type="button"
            onClick={onOpen}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
            aria-label={`View ${name}'s bank and properties`}
        >
            <ChevronRightIcon className="size-4" aria-hidden="true" />
        </button>
    );
}

function Avatar({
    name,
    image,
    bot,
    crown = false,
    small = false,
}: {
    name: string;
    image: string | null;
    bot: boolean;
    crown?: boolean;
    small?: boolean;
}) {
    return (
        <span className={cn("relative shrink-0", small ? "size-9" : "size-14", crown && "mt-0.5")}>
            <PlayerAvatar
                name={name}
                image={image}
                isBot={bot}
                size={small ? 36 : 56}
                className={cn(
                    "size-full object-[50%_20%] font-semibold",
                    image ? "bg-black ring-2 ring-gold/40" : "text-sm",
                    small && !image && "ring-1 ring-gold/35"
                )}
                fallbackClassName={cn(
                    "bg-gold text-[#1b1206]",
                    !small && "shadow-[0_0_28px_rgb(232_182_90/35%)] ring-2 ring-gold/25"
                )}
            />
            {crown ? (
                <CrownIcon
                    className="pointer-events-none absolute -top-2 -left-1.5 size-4 rotate-[-16deg] text-gold drop-shadow-[0_2px_6px_rgb(0_0_0/70%)]"
                    aria-hidden="true"
                />
            ) : null}
        </span>
    );
}
