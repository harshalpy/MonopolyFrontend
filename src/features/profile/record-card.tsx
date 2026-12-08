"use client";

import { useEffect, useState } from "react";
import { getStats } from "@/lib/api/progress";
import { Coin } from "@/features/puzzles/coin";
import { authClient } from "@/lib/auth-client";
import { getWallet } from "@/lib/api/coin-tables";
import type { PlayerStats } from "@/schemas/stats";

function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="grid gap-0.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
        </div>
    );
}

export function RecordCard() {
    const { data: session } = authClient.useSession();
    const userId = session?.user.id;
    const [stats, setStats] = useState<(PlayerStats & { coins: number }) | null>(null);

    useEffect(() => {
        if (!userId) return;
        let live = true;
        Promise.all([getStats(), getWallet()])
            .then(([next, wallet]) => {
                if (live) setStats({ ...next, coins: wallet.coins });
            })
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [userId]);

    if (!userId || !stats) return null;
    const rate = stats.matches === 0 ? 0 : Math.round((stats.wins / stats.matches) * 100);
    return (
        <section
            aria-labelledby="stats-title"
            className="grid gap-3 rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-5"
        >
            <div className="flex items-center justify-between gap-3">
                <h2 id="stats-title" className="font-semibold">
                    Your record
                </h2>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-gold tabular-nums">
                    <Coin size={20} /> {stats.coins.toLocaleString("en")} Coins
                </span>
            </div>
            {stats.matches === 0 ? (
                <p className="text-sm text-muted-foreground">
                    Finish a match and your record shows up here.
                </p>
            ) : (
                <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <Stat label="Matches" value={stats.matches} />
                    <Stat label="Wins" value={`${stats.wins} (${rate}%)`} />
                    <Stat label="Best streak" value={stats.bestStreak} />
                    <Stat label="Sets completed" value={stats.setsCompleted} />
                    <Stat label="Steals" value={stats.steals} />
                    <Stat label="Vetoes" value={stats.vetoes} />
                    <Stat label="Rent collected" value={`${stats.collected}M`} />
                    <Stat label="Best net worth" value={`${stats.bestNetWorth}M`} />
                    <Stat label="Current streak" value={stats.currentStreak} />
                </dl>
            )}
        </section>
    );
}
