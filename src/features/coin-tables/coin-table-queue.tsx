"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { coinArt } from "./coin-table-utils";
import { Button } from "@/components/ui/button";
import type { CoinQueue, CoinTables } from "@/schemas/game";
import { XIcon, UsersIcon, HourglassIcon } from "lucide-react";

function Elapsed({ since }: { since: number }) {
    const [nowMs, setNow] = useState(() => Date.now());
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1_000);
        return () => clearInterval(id);
    }, []);
    const seconds = Math.max(0, Math.floor((nowMs - since) / 1000));
    return (
        <span className="tabular-nums">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </span>
    );
}

type FindingProps = {
    queue: Extract<CoinQueue, { status: "waiting" | "matched" }>;
    catalogue: CoinTables;
    busy: boolean;
    onCancel: () => void;
};

export function Finding({ queue, catalogue, busy, onCancel }: FindingProps) {
    const tier = catalogue.tiers.find((t) => t.id === queue.tier);
    const format = catalogue.formats.find((f) => f.id === queue.format);
    const players = queue.status === "waiting" ? queue.players : (format?.players ?? 0);
    const seated = queue.status === "waiting" ? Math.min(queue.waiting, players) : players;
    return (
        <div
            role="status"
            aria-live="polite"
            className="grid justify-items-center gap-5 py-4 text-center"
        >
            <div className="relative grid size-28 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-gold/15" />
                <Image
                    src={coinArt(queue.tier)}
                    alt=""
                    width={84}
                    height={84}
                    className="relative"
                />
            </div>
            <div className="grid gap-1">
                <p className="text-xl font-semibold">
                    {queue.status === "matched"
                        ? "Table found! Taking your seat…"
                        : `Finding ${tier?.name ?? ""} ${format?.label ?? ""} players…`}
                </p>
                {queue.status === "waiting" ? (
                    <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                        <HourglassIcon className="size-3.5" aria-hidden="true" />
                        Waiting <Elapsed since={queue.joinedAt} />
                    </p>
                ) : null}
            </div>
            <ul aria-label={`${seated} of ${players} seats filled`} className="flex gap-2">
                {Array.from({ length: players }, (_, i) => (
                    <li
                        key={i}
                        className={cn(
                            "grid size-11 place-items-center rounded-full border-2",
                            i < seated
                                ? "border-gold bg-gold/20 text-gold"
                                : "animate-pulse border-dashed border-white/20 text-muted-foreground"
                        )}
                    >
                        <UsersIcon className="size-4" aria-hidden="true" />
                    </li>
                ))}
            </ul>
            <p className="text-sm text-muted-foreground">
                {seated} of {players} in the queue · the match starts the moment the table is full
            </p>
            {queue.status === "waiting" ? (
                <Button variant="outline" className="rounded-xl" disabled={busy} onClick={onCancel}>
                    <XIcon data-icon="inline-start" /> Leave the queue
                </Button>
            ) : null}
        </div>
    );
}
