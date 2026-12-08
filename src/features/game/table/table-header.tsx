"use client";

import { EmotePicker } from "./emotes";
import { TimerIcon } from "lucide-react";
import { RoomComms } from "../room-comms";
import type { GamePayload } from "../game-types";
import { AudioSettings } from "../background-music";
import { Countdown, ElapsedClock } from "./countdown";
import { AssetImage } from "@/components/asset-image";
import type { RoomConnection } from "../room-connection";

const CODE_CHIP =
    "inline-flex h-8 items-center rounded-full border border-white/10 bg-black/40 px-3 font-mono tracking-widest";

function MatchClock({ game }: { game: GamePayload }) {
    if (game.deadlines.clockEndsAt !== null)
        return (
            <span
                className="inline-flex h-8 items-center gap-1.5 font-semibold text-gold tabular-nums"
                title="Time left on the match clock"
            >
                <TimerIcon className="size-4" />
                <Countdown deadline={game.deadlines.clockEndsAt} format="clock" />
            </span>
        );
    return (
        <span
            className="inline-flex h-8 items-center gap-1.5 font-semibold text-muted-foreground tabular-nums"
            title="Time since match started"
        >
            <TimerIcon className="size-4" />
            <ElapsedClock startedAt={game.startedAt} />
        </span>
    );
}

export function RoomHeader({ code, game }: { code: string; game: GamePayload }) {
    return (
        <header className="flex h-9 shrink-0 items-center gap-2.5 text-sm sm:gap-3">
            <AudioSettings />
            <EmotePicker />
            <span className={CODE_CHIP}>{code}</span>
            <MatchClock game={game} />
        </header>
    );
}

export function CoinTableHeader({
    code,
    game,
    pot,
}: {
    code: string;
    game: GamePayload;
    pot: number;
}) {
    return (
        <header className="flex h-9 shrink-0 items-center gap-2.5 text-sm sm:gap-3">
            <AudioSettings />
            <EmotePicker />
            <span className={CODE_CHIP}>{code}</span>
            <span
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 pr-3 pl-1 font-semibold text-gold tabular-nums"
                aria-label={`Pot ${pot.toLocaleString("en")} Coins`}
            >
                <AssetImage src="/coins/gold.png" alt="" width={22} height={22} />
                Pot {pot.toLocaleString("en")}
            </span>
            <MatchClock game={game} />
        </header>
    );
}

/** Chat toggle for the table chrome - kept out of the shrinking header row. */
export function TableChatButton({
    connection,
    youId,
}: {
    connection?: RoomConnection;
    youId?: string | null;
}) {
    if (!connection || !youId) return null;
    return <RoomComms connection={connection} youId={youId} compact />;
}
