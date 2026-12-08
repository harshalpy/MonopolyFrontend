"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { MatchLog } from "./match-log";
import { ApiError } from "@/lib/api/client";
import { useEffect, useState } from "react";
import { getMatch } from "@/lib/api/matches";
import { Button } from "@/components/ui/button";
import { withNext } from "@/features/auth/auth-next";
import { BotIcon, Loader2Icon, ArrowLeftIcon } from "lucide-react";
import type { MatchDetail, MatchDetailPlayer } from "@/schemas/matches";
import {
    coinNet,
    ordinal,
    kindLabel,
    finishedOn,
    resultLabel,
    durationLabel,
    winReasonText,
} from "./match-format";

type Load = { status: "loading" } | { status: "missing" | "signedOut" | "error" } | MatchLoaded;
type MatchLoaded = { status: "ready"; match: MatchDetail };

function useMatch(id: string) {
    const [load, setLoad] = useState<Load>({ status: "loading" });
    useEffect(() => {
        let live = true;
        getMatch(id)
            .then((match) => {
                if (live) setLoad({ status: "ready", match });
            })
            .catch((error: unknown) => {
                if (!live) return;
                const status = error instanceof ApiError ? error.status : 0;
                if (status === 404) setLoad({ status: "missing" });
                else if (status === 401) setLoad({ status: "signedOut" });
                else setLoad({ status: "error" });
            });
        return () => {
            live = false;
        };
    }, [id]);
    return load;
}

const SHELL = "mx-auto grid w-full max-w-4xl content-start gap-6 px-5 py-8 lg:py-10";

export function MatchDetailScreen({ id, withLog }: { id: string; withLog: boolean }) {
    const load = useMatch(id);
    if (load.status === "loading")
        return (
            <main className="grid flex-1 place-items-center">
                <Loader2Icon className="size-8 animate-spin text-gold" aria-label="Loading" />
            </main>
        );
    if (load.status !== "ready") return <Unavailable reason={load.status} id={id} />;
    const { match } = load;
    return (
        <main className={SHELL}>
            <BackLink />
            <MatchHeader match={match} />
            <Standings match={match} />
            {withLog ? (
                <MatchLog matchId={match.id} players={match.players} youSeat={match.you.seat} />
            ) : null}
        </main>
    );
}

function BackLink() {
    return (
        <Link
            href="/profile"
            className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
            <ArrowLeftIcon className="size-4" aria-hidden="true" /> Your profile
        </Link>
    );
}

const UNAVAILABLE = {
    missing: "We couldn't find that match. Only players who sat in it can see it.",
    signedOut: "Log in to see your matches.",
    error: "Couldn't load this match. Try again in a moment.",
} as const;

function Unavailable({ reason, id }: { reason: keyof typeof UNAVAILABLE; id: string }) {
    return (
        <main className={SHELL}>
            <BackLink />
            <p className="text-center text-muted-foreground">{UNAVAILABLE[reason]}</p>
            {reason === "signedOut" ? (
                <Button asChild className="justify-self-center">
                    <Link href={withNext("/login", `/matches/${id}`)}>Log in</Link>
                </Button>
            ) : null}
        </main>
    );
}

function MatchHeader({ match }: { match: MatchDetail }) {
    const facts = [
        kindLabel(match.kind),
        match.teams ? "Teams 2v2" : `${match.players.length} players`,
        durationLabel(match.durationSeconds),
        `${match.turns} turns`,
    ];
    return (
        <header className="grid gap-2 rounded-3xl border border-gold/25 bg-[linear-gradient(160deg,rgb(40_30_12/80%),rgb(11_11_11/92%)_55%)] p-6">
            <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">
                Room {match.roomCode} · {finishedOn(match.finishedAt)}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
                {match.you.won ? "You won" : `You finished ${ordinal(match.you.place)}`}
            </h1>
            <p className="text-muted-foreground">{winReasonText(match)}</p>
            <p className="text-sm text-muted-foreground">
                {facts.join(" · ")}
                {match.coinTable ? ` · ${coinNet(match.coinTable.net)}` : ""}
            </p>
        </header>
    );
}

const STAT_COLUMNS: { key: keyof MatchDetailPlayer; label: string; suffix?: string }[] = [
    { key: "netWorth", label: "Net worth", suffix: "M" },
    { key: "completeSets", label: "Sets" },
    { key: "bank", label: "Bank", suffix: "M" },
    { key: "steals", label: "Steals" },
    { key: "vetoes", label: "Vetoes" },
    { key: "collected", label: "Collected", suffix: "M" },
];

function Standings({ match }: { match: MatchDetail }) {
    const rows = [...match.players].sort((a, b) => a.place - b.place || a.seat - b.seat);
    return (
        <section aria-labelledby="standings-title" className="grid gap-3">
            <h2 id="standings-title" className="font-semibold">
                Standings
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full text-sm tabular-nums">
                    <thead className="bg-white/[0.04] text-left text-xs text-muted-foreground">
                        <tr>
                            <th scope="col" className="px-3 py-2 font-medium">
                                Place
                            </th>
                            <th scope="col" className="px-3 py-2 font-medium">
                                Player
                            </th>
                            {STAT_COLUMNS.map((c) => (
                                <th key={c.key} scope="col" className="px-3 py-2 font-medium">
                                    {c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((player) => (
                            <PlayerRow
                                key={player.seat}
                                player={player}
                                you={player.seat === match.you.seat}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

const TEAM = ["Team A", "Team B"] as const;

function PlayerRow({ player, you }: { player: MatchDetailPlayer; you: boolean }) {
    return (
        <tr className={cn("border-t border-white/8", you && "bg-gold/[0.06]")}>
            <td className={cn("px-3 py-2.5 font-semibold", player.won && "text-gold")}>
                {resultLabel({ seat: player.seat, won: player.won, place: player.place })}
            </td>
            <th scope="row" className="px-3 py-2.5 text-left font-medium">
                <span className="flex items-center gap-1.5">
                    {player.isBot ? (
                        <BotIcon className="size-3.5 text-muted-foreground" aria-label="Bot" />
                    ) : null}
                    {player.name}
                    {you ? <span className="text-xs text-gold">(you)</span> : null}
                    {player.team === null ? null : (
                        <span className="text-xs text-muted-foreground">{TEAM[player.team]}</span>
                    )}
                </span>
            </th>
            {STAT_COLUMNS.map((c) => (
                <td key={c.key} className="px-3 py-2.5">
                    {String(player[c.key])}
                    {c.suffix ?? ""}
                </td>
            ))}
        </tr>
    );
}
