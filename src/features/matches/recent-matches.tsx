"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { listMatches } from "@/lib/api/matches";
import type { MatchSummary } from "@/schemas/matches";
import { HistoryIcon, Loader2Icon, ChevronRightIcon } from "lucide-react";
import { coinNet, kindLabel, finishedOn, resultLabel, durationLabel } from "./match-format";

const PAGE_SIZE = 10;

type History = {
    matches: MatchSummary[];
    nextBefore: string | null;
    status: "loading" | "idle" | "more" | "error";
};

function useMatchHistory() {
    const [history, setHistory] = useState<History>({
        matches: [],
        nextBefore: null,
        status: "loading",
    });
    useEffect(() => {
        let live = true;
        listMatches({ limit: PAGE_SIZE })
            .then((page) => {
                if (live) setHistory({ ...page, status: "idle" });
            })
            .catch(() => {
                if (live) setHistory((h) => ({ ...h, status: "error" }));
            });
        return () => {
            live = false;
        };
    }, []);
    async function loadMore() {
        const before = history.nextBefore;
        if (!before) return;
        setHistory((h) => ({ ...h, status: "more" }));
        try {
            const page = await listMatches({ limit: PAGE_SIZE, before });
            setHistory((h) => ({
                matches: [...h.matches, ...page.matches],
                nextBefore: page.nextBefore,
                status: "idle",
            }));
        } catch {
            setHistory((h) => ({ ...h, status: "error" }));
        }
    }
    return { history, loadMore };
}

export function RecentMatches() {
    const { history, loadMore } = useMatchHistory();
    const { matches, nextBefore, status } = history;
    return (
        <section
            aria-labelledby="matches-title"
            className="grid gap-4 rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-5"
        >
            <h2 id="matches-title" className="flex items-center gap-2 font-semibold">
                <HistoryIcon className="size-4 text-gold" aria-hidden="true" />
                Recent matches
            </h2>
            {status === "loading" ? (
                <Loader2Icon
                    className="mx-auto size-6 animate-spin text-gold"
                    aria-label="Loading matches"
                />
            ) : null}
            {status !== "loading" && matches.length === 0 && status !== "error" ? (
                <p className="text-sm text-muted-foreground">
                    No finished matches yet. Your next one shows up here.
                </p>
            ) : null}
            {matches.length > 0 ? (
                <ul className="grid gap-2">
                    {matches.map((match) => (
                        <MatchRow key={match.id} match={match} />
                    ))}
                </ul>
            ) : null}
            {status === "error" ? (
                <p role="alert" className="text-sm text-destructive">
                    Couldn&apos;t load your matches. Try again in a moment.
                </p>
            ) : null}
            {nextBefore ? (
                <Button
                    type="button"
                    variant="outline"
                    className="justify-self-center border-white/15"
                    disabled={status === "more"}
                    onClick={() => void loadMore()}
                >
                    {status === "more" ? <Loader2Icon className="animate-spin" /> : null}
                    Load more
                </Button>
            ) : null}
        </section>
    );
}

function MatchRow({ match }: { match: MatchSummary }) {
    const opponents = match.players
        .filter((p) => p.seat !== match.you.seat)
        .map((p) => p.name)
        .join(", ");
    return (
        <li>
            <Link
                href={`/matches/${match.id}`}
                className="group flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-3.5 py-3 transition-colors hover:border-gold/40 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
            >
                <span
                    className={cn(
                        "w-20 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-semibold",
                        match.you.won
                            ? "bg-gold/15 text-gold ring-1 ring-gold/40"
                            : "bg-white/6 text-muted-foreground"
                    )}
                >
                    {resultLabel(match.you)}
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="truncate text-sm font-medium">vs {opponents || "nobody"}</span>
                    <span className="truncate text-xs text-muted-foreground">
                        {kindLabel(match.kind)} · {durationLabel(match.durationSeconds)} ·{" "}
                        {finishedOn(match.finishedAt)}
                    </span>
                </span>
                {match.coinTable ? (
                    <span
                        className={cn(
                            "shrink-0 text-xs font-semibold tabular-nums",
                            match.coinTable.net >= 0 ? "text-gold" : "text-muted-foreground"
                        )}
                    >
                        {coinNet(match.coinTable.net)}
                    </span>
                ) : null}
                <ChevronRightIcon
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                />
            </Link>
        </li>
    );
}
