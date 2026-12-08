"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getMatchEvents } from "@/lib/api/matches";
import { eventLine } from "@/features/game/intent-label";
import type { SeatInfo } from "@/features/game/game-types";
import type { MatchDetailPlayer } from "@/schemas/matches";
import { Loader2Icon, ScrollTextIcon } from "lucide-react";
import { useCatalogue } from "@/features/game/catalogue-context";

type LogState = { status: "closed" | "loading" | "error" } | { status: "open"; lines: string[] };

const seatsOf = (players: readonly MatchDetailPlayer[]): SeatInfo[] =>
    players.map((p) => ({
        seat: p.seat,
        playerId: p.playerId,
        name: p.name,
        image: null,
        isBot: p.isBot,
        away: false,
        connected: true,
    }));

export function MatchLog({
    matchId,
    players,
    youSeat,
}: {
    matchId: string;
    players: readonly MatchDetailPlayer[];
    youSeat: number;
}) {
    const lookup = useCatalogue();
    const [log, setLog] = useState<LogState>({ status: "closed" });
    async function open() {
        setLog({ status: "loading" });
        try {
            const events = await getMatchEvents(matchId);
            const seats = seatsOf(players).sort((a, b) => a.seat - b.seat);
            const names = {
                card: lookup.card,
                districtName: lookup.districtName,
                seatName: (seat: number) => seats[seat]?.name ?? `Seat ${seat + 1}`,
            };
            const lines = events.flatMap(({ event }) => {
                const line = eventLine(event, names, seats, youSeat);
                return line ? [line] : [];
            });
            setLog({ status: "open", lines });
        } catch {
            setLog({ status: "error" });
        }
    }
    return (
        <section aria-labelledby="log-title" className="grid gap-3">
            <h2 id="log-title" className="flex items-center gap-2 font-semibold">
                <ScrollTextIcon className="size-4 text-gold" aria-hidden="true" />
                Play-by-play
            </h2>
            {log.status === "open" ? (
                <ol className="grid max-h-96 gap-1 overflow-y-auto rounded-2xl border border-white/8 bg-black/30 p-3 text-sm text-muted-foreground">
                    {log.lines.map((line, i) => (
                        <li key={i}>{line}</li>
                    ))}
                </ol>
            ) : (
                <Button
                    type="button"
                    variant="outline"
                    className="justify-self-start border-white/15"
                    disabled={log.status === "loading"}
                    onClick={() => void open()}
                >
                    {log.status === "loading" ? <Loader2Icon className="animate-spin" /> : null}
                    Show every move
                </Button>
            )}
            {log.status === "error" ? (
                <p role="alert" className="text-sm text-destructive">
                    Couldn&apos;t load the moves. Try again in a moment.
                </p>
            ) : null}
        </section>
    );
}
