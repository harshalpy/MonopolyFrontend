"use client";

import { DailyCard } from "./daily-card";
import { usePuzzle } from "./use-puzzle";
import { assetUrl } from "@/lib/asset-url";
import { Leaderboard } from "./daily-board";
import { PuzzleFrame } from "./puzzle-frame";
import { PuzzleTable } from "./puzzle-table";
import { shareResult } from "./share-result";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { getDailyHub } from "@/lib/api/puzzles";
import { StreakTimeline } from "./streak-timeline";
import { StatusCard, RetryButton } from "./status-card";
import { Coin, CoinBalance, ShieldBalance } from "./coin";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { useRef, useState, useEffect, type ReactNode } from "react";
import { refreshWallet, useWallet } from "@/features/account/wallet-store";
import type { DailyStatus, PuzzleSession, Leaderboard as Board } from "@/schemas/puzzles";

type Loaded = { daily: DailyStatus; board: Board };
type Load = { loaded: Loaded | null; failed: string | null };

function useDaily() {
    const [reload, setReload] = useState(0);
    const [load, setLoad] = useState<Load>({ loaded: null, failed: null });

    useEffect(() => {
        let live = true;
        getDailyHub()
            .then(({ daily, leaderboard }) => {
                if (live) setLoad({ loaded: { daily, board: leaderboard }, failed: null });
            })
            .catch((error: unknown) => {
                const failed =
                    error instanceof Error ? error.message : "Couldn't load today's deal";
                if (live) setLoad((s) => ({ ...s, failed }));
            });
        return () => {
            live = false;
        };
    }, [reload]);

    return {
        ...load,
        refresh: () => setReload((n) => n + 1),
    };
}

function useShare() {
    const [shared, setShared] = useState<string | null>(null);
    const sharing = useRef(false);
    async function share(daily: DailyStatus) {
        if (sharing.current) return;
        sharing.current = true;
        setShared("Making your picture…");
        try {
            setShared(await shareResult(daily));
        } catch {
            setShared(null);
        } finally {
            sharing.current = false;
        }
    }
    return { shared, share };
}

const ART = assetUrl("/illustrations/coin-tables.jpg");

function HubSkeleton() {
    return (
        <div
            className="site-container grid animate-pulse items-start gap-5 lg:grid-cols-[1.3fr_1fr]"
            aria-busy="true"
            aria-label="Loading today's deal"
        >
            <div className="min-h-72 rounded-2xl bg-white/[0.06]" />
            <div className="grid gap-5">
                <div className="min-h-28 rounded-2xl bg-white/[0.06]" />
                <div className="min-h-48 rounded-2xl bg-white/[0.06]" />
            </div>
        </div>
    );
}

export function DailyHub({ intro }: { intro: ReactNode }) {
    const puzzle = usePuzzle();
    const { data: session } = authClient.useSession();
    const wallet = useWallet(session?.user.id);
    const { loaded, failed, refresh } = useDaily();
    const { shared, share } = useShare();

    if (!loaded)
        return (
            <PuzzleFrame intro={intro} wide art={ART}>
                {failed ? (
                    <StatusCard wide role="alert">
                        <p className="text-lg font-semibold">Today&apos;s deal didn&apos;t load</p>
                        <p className="text-muted-foreground">{failed}</p>
                        <RetryButton onRetry={refresh} />
                    </StatusCard>
                ) : (
                    <HubSkeleton />
                )}
            </PuzzleFrame>
        );

    const { daily, board } = loaded;
    const coins = wallet?.coins ?? 0;
    const shields = wallet?.shields ?? 0;
    const back = () => {
        puzzle.reset();
        refresh();
    };
    if (puzzle.current) {
        const { current } = puzzle;
        return (
            <PuzzleTable
                key={current.session.id}
                current={current}
                log={puzzle.log}
                error={puzzle.error}
                onIntent={(intent) =>
                    void puzzle.play(intent).then((after) => {
                        if (after && after.session.status !== "playing") {
                            void refreshWallet({ walletOnly: true });
                            refresh();
                        }
                    })
                }
                onDismissError={puzzle.clearError}
                onExit={back}
                exitLabel="Daily Deal"
                result={
                    <DailyResult
                        daily={daily}
                        session={current.session}
                        coins={coins}
                        onShare={() => void share(daily)}
                        onRetry={() => void puzzle.start({ kind: "daily" })}
                        onBack={back}
                        shared={shared}
                    />
                }
            />
        );
    }

    return (
        <PuzzleFrame
            intro={intro}
            aside={
                wallet ? (
                    <div className="flex flex-wrap items-center gap-2">
                        <ShieldBalance shields={shields} />
                        <CoinBalance coins={coins} />
                    </div>
                ) : null
            }
            wide
            fit
            art={ART}
        >
            <div className="site-container grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
                <DailyCard
                    daily={daily}
                    busy={puzzle.busy}
                    error={puzzle.error}
                    shared={shared}
                    onShare={() => void share(daily)}
                    onStart={() => void puzzle.start({ kind: "daily" })}
                />
                <div className="grid gap-5">
                    <StreakTimeline streak={daily.streak} />
                    <Leaderboard board={board} />
                </div>
            </div>
        </PuzzleFrame>
    );
}

type ResultProps = {
    daily: DailyStatus;
    session: PuzzleSession["session"];
    coins: number;
    shared: string | null;
    onShare: () => void;
    onRetry: () => void;
    onBack: () => void;
};

function resultText(daily: DailyStatus, session: ResultProps["session"], left: number) {
    if (session.status === "solved")
        return `You solved Daily Deal #${daily.number} on attempt ${session.attempt ?? 1}.`;
    if (left > 0)
        return `Your turn ended before the win. ${left} ${left === 1 ? "attempt" : "attempts"} left today, for ${(daily.rewards.attempts[daily.rewards.attempts.length - left] ?? 0).toLocaleString("en")}+ Coins.`;
    return "That was your last attempt today. A new deal arrives tomorrow.";
}

function DailyResult({ daily, session, coins, shared, onShare, onRetry, onBack }: ResultProps) {
    const solved = session.status === "solved";
    const left = daily.attempts.max - (session.attempt ?? daily.attempts.used);
    const reward = session.reward;
    return (
        <>
            {solved && reward ? <RewardBurst reward={reward} coins={coins} /> : null}
            <h2 className="text-2xl font-semibold">{solved ? "Deal closed!" : "So close"}</h2>
            <p className="text-sm text-muted-foreground">{resultText(daily, session, left)}</p>
            <div className="grid gap-2">
                {solved ? (
                    <Button size="lg" className={PRIMARY_BUTTON} onClick={onShare}>
                        Share result
                    </Button>
                ) : null}
                {!solved && left > 0 ? (
                    <Button size="lg" className={PRIMARY_BUTTON} onClick={onRetry}>
                        Try again
                    </Button>
                ) : null}
                {shared ? <p className="text-xs text-success">{shared}</p> : null}
                <Button variant="ghost" onClick={onBack}>
                    Back to the Daily Deal
                </Button>
            </div>
        </>
    );
}

function RewardBurst({
    reward,
    coins,
}: {
    reward: NonNullable<ResultProps["session"]["reward"]>;
    coins: number;
}) {
    const rows = [
        { label: "Solve", coins: reward.base },
        { label: "Speed bonus", coins: reward.speed },
        { label: `Streak day ${reward.streakDay}`, coins: reward.streak },
    ];
    return (
        <div className="grid justify-items-center gap-2">
            <Coin size={88} className="animate-in duration-500 zoom-in-50 fade-in spin-in-12" />
            <p className="font-heading text-3xl font-bold text-gold tabular-nums">
                +{reward.coins.toLocaleString("en")} Coins
            </p>
            <dl className="grid w-full max-w-xs gap-1 text-sm">
                {rows.map((row) => (
                    <div key={row.label} className="flex justify-between">
                        <dt className="text-muted-foreground">{row.label}</dt>
                        <dd className="font-semibold tabular-nums">
                            +{row.coins.toLocaleString("en")}
                        </dd>
                    </div>
                ))}
                {reward.shield ? (
                    <div className="flex justify-between text-sky-200">
                        <dt>No-Coin-Loss Shield</dt>
                        <dd className="font-semibold">+1</dd>
                    </div>
                ) : null}
            </dl>
            <p className="text-xs text-muted-foreground tabular-nums">
                Balance {coins.toLocaleString("en")}
            </p>
        </div>
    );
}
