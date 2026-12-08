"use client";

import { cn } from "@/lib/utils";
import { n } from "./profile-parts";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/asset-image";
import { Countdown } from "@/features/game/table/countdown";
import type { Mission, Missions } from "@/schemas/progress";
import { refreshWallet } from "@/features/account/wallet-store";
import { CheckIcon, Shuffle, Loader2Icon, TargetIcon } from "lucide-react";
import { getMissions, claimMission, rerollMission } from "@/lib/api/progress";

export function MissionsPanel() {
    const [missions, setMissions] = useState<Missions | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        getMissions()
            .then(setMissions)
            .catch(() => setError("Couldn't load your missions."));
    }, []);

    async function act(key: string, run: () => Promise<Missions>) {
        setBusy(key);
        setError(null);
        try {
            setMissions(await run());
            refreshWallet();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
        } finally {
            setBusy(null);
        }
    }

    const claim = (m: Mission) =>
        void act(
            `claim:${m.period}:${m.slot}`,
            async () => (await claimMission(m.period, m.slot)).missions
        );

    return (
        <section
            aria-labelledby="missions-title"
            className="grid gap-3 rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-5"
        >
            <div className="flex items-center justify-between gap-3">
                <h2 id="missions-title" className="flex items-center gap-2 font-semibold">
                    <TargetIcon className="size-4 text-gold" aria-hidden="true" /> Missions
                </h2>
                {missions ? (
                    <span className="text-xs text-muted-foreground">
                        New in{" "}
                        <Countdown
                            deadline={Date.parse(missions.resetsAt)}
                            format="clock"
                            className="tabular-nums"
                        />
                    </span>
                ) : null}
            </div>
            {error ? (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            ) : null}
            {!missions ? (
                <Loader2Icon
                    className="mx-auto size-6 animate-spin text-gold"
                    aria-label="Loading"
                />
            ) : (
                <>
                    <ul className="grid gap-2">
                        {missions.daily.map((m) => (
                            <MissionRow
                                key={`${m.period}:${m.slot}`}
                                mission={m}
                                busy={busy}
                                onClaim={() => claim(m)}
                                onReroll={
                                    missions.rerollAvailable && !m.completed
                                        ? () =>
                                              void act(`reroll:${m.slot}`, () =>
                                                  rerollMission(m.slot)
                                              )
                                        : undefined
                                }
                            />
                        ))}
                    </ul>
                    {missions.weekly.length > 0 ? (
                        <>
                            <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                                Weekly challenge
                            </p>
                            <ul className="grid gap-2">
                                {missions.weekly.map((m) => (
                                    <MissionRow
                                        key={`${m.period}:${m.slot}`}
                                        mission={m}
                                        busy={busy}
                                        onClaim={() => claim(m)}
                                    />
                                ))}
                            </ul>
                        </>
                    ) : null}
                </>
            )}
        </section>
    );
}

function MissionRow({
    mission,
    busy,
    onClaim,
    onReroll,
}: {
    mission: Mission;
    busy: string | null;
    onClaim: () => void;
    onReroll?: (() => void) | undefined;
}) {
    const share = Math.min(1, mission.progress / mission.target);
    return (
        <li
            className={cn(
                "flex items-center gap-3 rounded-2xl border p-3",
                mission.completed && !mission.claimed
                    ? "border-gold/50 bg-gold/[0.08]"
                    : "border-white/10 bg-white/[0.03]"
            )}
        >
            <div className="grid min-w-0 flex-1 gap-1.5">
                <p className="flex items-center justify-between gap-2 text-sm font-medium">
                    <span className="truncate">{mission.title}</span>
                    <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-gold tabular-nums">
                        <AssetImage src="/coins/gold.png" alt="" width={14} height={14} />{" "}
                        {n(mission.coins)}
                    </span>
                </p>
                <span className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <span
                        className="block h-full rounded-full bg-gold"
                        style={{ width: `${Math.round(share * 100)}%` }}
                    />
                </span>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                    {mission.progress} / {mission.target}
                </span>
            </div>
            {mission.claimed ? (
                <span className="flex items-center gap-1 text-xs font-semibold text-success">
                    <CheckIcon className="size-3.5" strokeWidth={3} /> Claimed
                </span>
            ) : mission.completed ? (
                <Button size="sm" className="rounded-lg" disabled={busy !== null} onClick={onClaim}>
                    Claim
                </Button>
            ) : onReroll ? (
                <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-full text-muted-foreground"
                    aria-label={`Swap "${mission.title}" for another mission (once a day)`}
                    disabled={busy !== null}
                    onClick={onReroll}
                >
                    <Shuffle className="size-4" />
                </Button>
            ) : null}
        </li>
    );
}
