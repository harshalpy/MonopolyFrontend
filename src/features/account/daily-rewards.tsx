"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { refreshWallet } from "./wallet-store";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/asset-image";
import { claimDailyReward } from "@/lib/api/progress";
import type { DailyRewards } from "@/schemas/rewards";
import { Countdown } from "@/features/game/table/countdown";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { VerifyEmailCard, isEmailNotVerified } from "./verify-email";
import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import {
    getCachedDailyRewards,
    resetMeBootstrap,
    setDailyRewards,
    subscribeDailyRewards,
} from "./me-bootstrap";
import {
    GiftIcon,
    LockIcon,
    CheckIcon,
    Loader2Icon,
    SwordsIcon,
    CalendarCheckIcon,
} from "lucide-react";
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogTrigger,
    DialogDescription,
} from "@/components/ui/dialog";

type Claim = Parameters<typeof claimDailyReward>[0];

const n = (value: number) => value.toLocaleString("en");

function useDailyRewards(userId: string | undefined) {
    const rewards = useSyncExternalStore(subscribeDailyRewards, getCachedDailyRewards, () => null);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [needsVerify, setNeedsVerify] = useState(false);
    const load = useCallback(() => {
        void refreshWallet();
    }, []);

    useEffect(() => {
        if (!userId) return;
        resetMeBootstrap(userId);
        load();
        const onShow = () => {
            if (!document.hidden) load();
        };
        document.addEventListener("visibilitychange", onShow);
        return () => document.removeEventListener("visibilitychange", onShow);
    }, [userId, load]);

    async function claim(request: Claim, key: string) {
        setBusy(key);
        setError(null);
        setNeedsVerify(false);
        try {
            setDailyRewards((await claimDailyReward(request)).rewards);
            void refreshWallet({ walletOnly: true });
        } catch (e) {
            if (isEmailNotVerified(e)) setNeedsVerify(true);
            else setError(e instanceof Error ? e.message : "Couldn't collect that reward");
        } finally {
            setBusy(null);
        }
    }
    return { rewards, busy, error, needsVerify, load, claim };
}

const GIFT_BTN =
    "relative grid size-9 shrink-0 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold";

function GiftFace({ ready = 0 }: { ready?: number }) {
    return (
        <>
            <GiftIcon className={cn("size-4", ready > 0 && "animate-bounce")} aria-hidden="true" />
            {ready > 0 ? (
                <span className="absolute -top-1 -right-1 grid size-4.5 place-items-center rounded-full bg-coral text-[0.65rem] font-bold text-white ring-2 ring-background">
                    {ready}
                </span>
            ) : null}
        </>
    );
}

export function DailyRewardsButton({ className }: { className?: string }) {
    const { data: session, isPending } = authClient.useSession();
    const { rewards, busy, error, needsVerify, load, claim } = useDailyRewards(session?.user.id);
    // Keep the gift slot while session/rewards load so the navbar doesn't jump.
    if (!isPending && !session) return null;
    if (!session || !rewards)
        return (
            <span aria-hidden="true" className={cn(GIFT_BTN, className)}>
                <GiftFace />
            </span>
        );
    return (
        <Dialog onOpenChange={(open) => open && load()}>
            <DialogTrigger asChild>
                <button
                    type="button"
                    aria-label={
                        rewards.ready > 0
                            ? `Daily rewards: ${rewards.ready} ready to collect`
                            : "Daily rewards"
                    }
                    className={cn(
                        GIFT_BTN,
                        "transition-colors hover:border-gold/70 hover:bg-gold/15",
                        className
                    )}
                >
                    <GiftFace ready={rewards.ready} />
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-md gap-5 border-gold/25 bg-[#0b0b0b]/95 backdrop-blur-xl">
                <DialogHeader className="text-left">
                    <DialogTitle className="flex items-center gap-2 text-2xl">
                        <GiftIcon className="size-6 text-gold" aria-hidden="true" /> Daily rewards
                    </DialogTitle>
                    <DialogDescription>
                        Free Coins every day. New rewards in{" "}
                        <Countdown
                            deadline={Date.parse(rewards.resetsAt)}
                            format="clock"
                            className="font-semibold text-foreground tabular-nums"
                        />
                    </DialogDescription>
                </DialogHeader>
                {needsVerify ? <VerifyEmailCard role="alert" /> : null}
                {error ? (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                ) : null}
                <LoginBonus rewards={rewards} busy={busy} onClaim={claim} />
                <MatchMilestones rewards={rewards} busy={busy} onClaim={claim} />
            </DialogContent>
        </Dialog>
    );
}

type SectionProps = {
    rewards: DailyRewards;
    busy: string | null;
    onClaim: (request: Claim, key: string) => Promise<void>;
};

function ClaimButton({
    label,
    busy,
    onClick,
}: {
    label: string;
    busy: boolean;
    onClick: () => void;
}) {
    return (
        <Button
            size="sm"
            className={cn(PRIMARY_BUTTON, "h-9 w-auto shrink-0 px-4")}
            disabled={busy}
            onClick={onClick}
        >
            {busy ? <Loader2Icon className="animate-spin" /> : null}
            {label}
        </Button>
    );
}

function Collected() {
    return (
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-success">
            <CheckIcon className="size-4" strokeWidth={3} aria-hidden="true" /> Collected
        </span>
    );
}

function LoginBonus({ rewards, busy, onClaim }: SectionProps) {
    const { login } = rewards;
    return (
        <section
            aria-label="Daily login bonus"
            className={cn(
                "flex items-center gap-3 rounded-2xl border p-3.5",
                login.claimed ? "border-white/10 bg-white/[0.03]" : "border-gold/45 bg-gold/[0.08]"
            )}
        >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                <CalendarCheckIcon className="size-5" aria-hidden="true" />
            </span>
            <div className="grid min-w-0 flex-1 gap-0.5">
                <p className="font-semibold">Daily login bonus</p>
                <p className="flex items-center gap-1 text-sm font-bold text-gold tabular-nums">
                    <AssetImage src="/coins/gold.png" alt="" width={16} height={16} />+
                    {n(login.coins)}
                </p>
            </div>
            {login.claimed ? (
                <Collected />
            ) : (
                <ClaimButton
                    label="Collect"
                    busy={busy === "login"}
                    onClick={() => void onClaim({ kind: "login" }, "login")}
                />
            )}
        </section>
    );
}

function MatchMilestones({ rewards, busy, onClaim }: SectionProps) {
    const { played, milestones } = rewards.matches;
    const top = milestones.at(-1)?.matches ?? 1;
    return (
        <section aria-label="Match milestones" className="grid gap-3">
            <div className="flex items-end justify-between gap-2">
                <div>
                    <p className="font-semibold">Play matches today</p>
                    <p className="text-sm text-muted-foreground">
                        Every match you finish counts - friends, online, or vs bots.
                    </p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums">
                    <span className="text-gold">{Math.min(played, top)}</span>/{top} played
                </p>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                    className="h-full rounded-full bg-linear-to-r from-[#d69d3f] to-[#f6d892] transition-[width]"
                    style={{ width: `${Math.min(100, (played / top) * 100)}%` }}
                />
            </div>
            <ol className="grid gap-2">
                {milestones.map((step) => {
                    const key = `matches:${step.matches}`;
                    return (
                        <li
                            key={step.matches}
                            className={cn(
                                "flex items-center gap-3 rounded-xl border px-3 py-2.5",
                                step.ready
                                    ? "border-gold/50 bg-gold/[0.08] shadow-[0_0_24px_-12px_rgb(232_182_90/60%)]"
                                    : "border-white/[0.07] bg-white/[0.025]"
                            )}
                        >
                            <span
                                className={cn(
                                    "grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold",
                                    step.claimed || step.ready
                                        ? "bg-gold text-[#1b1206]"
                                        : "bg-white/8 text-muted-foreground"
                                )}
                            >
                                {step.matches}x
                            </span>
                            <span className="grid min-w-0 flex-1">
                                <span className="text-sm font-medium">{step.matches} matches</span>
                                <span className="text-sm font-bold text-gold tabular-nums">
                                    +{n(step.coins)} Coins
                                </span>
                            </span>
                            {step.claimed ? <Collected /> : null}
                            {step.ready ? (
                                <ClaimButton
                                    label="Collect"
                                    busy={busy === key}
                                    onClick={() =>
                                        void onClaim(
                                            { kind: "matches", matches: step.matches },
                                            key
                                        )
                                    }
                                />
                            ) : null}
                            {!step.claimed && !step.ready ? (
                                <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">
                                    <LockIcon className="size-3.5" aria-hidden="true" />
                                    {step.matches - played} to go
                                </span>
                            ) : null}
                        </li>
                    );
                })}
            </ol>
            <Button variant="outline" className="h-10 rounded-xl" asChild>
                <Link href="/play">
                    <SwordsIcon data-icon="inline-start" /> Play a match
                </Link>
            </Button>
        </section>
    );
}
