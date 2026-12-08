"use client";

import { cn } from "@/lib/utils";
import { Countdown } from "./countdown";
import { ChevronRightIcon } from "lucide-react";
import type { GamePayload } from "../game-types";
import { PlayerAvatar } from "@/components/player-avatar";

const PLAYS_PER_TURN = 3;

export function TurnSpotlight({ game }: { game: GamePayload }) {
    const { view, seats, deadlines } = game;
    const seat = seats[view.turn.seat];
    const you = view.turn.seat === view.you.seat;
    const name = you ? "Your turn" : seatName(game, view.turn.seat);
    const nextName = nextUp(game);

    return (
        <div
            role="status"
            aria-label={you ? "Your turn" : `${name} is playing`}
            className={cn(
                "flex max-w-full min-w-0 items-center gap-3 rounded-full border bg-black/55 py-2 pr-3 pl-2 shadow-[0_18px_50px_-20px_rgb(0_0_0/90%)] backdrop-blur-md sm:gap-4 sm:pr-5",
                you ? "border-gold/60 shadow-[0_0_32px_rgb(232_182_90/22%)]" : "border-white/10"
            )}
        >
            <PlayerAvatar
                name={seatName(game, view.turn.seat)}
                image={seat?.image}
                isBot={seat?.isBot}
                size={44}
                className={cn("size-11 text-lg ring-2", you ? "ring-gold/40" : "ring-white/15")}
                fallbackClassName={you ? "bg-gold text-[#1b1206]" : "bg-white/10"}
            />
            <div className="grid min-w-0 gap-0.5">
                <span className="flex min-w-0 items-baseline gap-2">
                    <span className={cn("truncate text-lg font-semibold", you && "text-gold")}>
                        {name}
                    </span>
                    {you ? null : (
                        <span className="shrink-0 text-sm text-muted-foreground">is playing</span>
                    )}
                </span>
                <span className="flex min-w-0 items-center gap-3 text-xs text-muted-foreground">
                    <PlayPips left={view.turn.playsLeft} />
                    <span className="flex min-w-0 items-center gap-0.5">
                        Next <ChevronRightIcon className="size-3 shrink-0" />
                        <span className="truncate">{nextName}</span>
                    </span>
                </span>
            </div>
            <Countdown
                deadline={deadlines.turnEndsAt}
                idle="-"
                className="ml-1 grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-semibold tabular-nums"
            />
        </div>
    );
}

function seatName(game: GamePayload, seat: number) {
    return game.seats[seat]?.name ?? `Seat ${seat}`;
}

function nextUp(game: GamePayload) {
    const { view } = game;
    const order = view.players.map((p) => p.seat);
    const next = order[(order.indexOf(view.turn.seat) + 1) % order.length] ?? view.turn.seat;
    return next === view.you.seat ? "You" : seatName(game, next);
}

function PlayPips({ left }: { left: number }) {
    return (
        <span className="flex shrink-0 items-center gap-1" aria-label={`${left} plays left`}>
            {Array.from({ length: PLAYS_PER_TURN }, (_, i) => (
                <span
                    key={i}
                    className={cn("size-2 rounded-full", i < left ? "bg-gold" : "bg-white/15")}
                />
            ))}
            <span className="ml-1 whitespace-nowrap">{left} plays left</span>
        </span>
    );
}
