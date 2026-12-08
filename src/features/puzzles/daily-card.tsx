import { cn } from "@/lib/utils";
import { Coin, tierFor } from "./coin";
import { Button } from "@/components/ui/button";
import type { DailyStatus } from "@/schemas/puzzles";
import { Countdown } from "@/features/game/table/countdown";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { goalText, formatMs, shareText } from "./puzzle-text";
import {
    ZapIcon,
    CheckIcon,
    Share2Icon,
    ShieldIcon,
    Loader2Icon,
    TimerResetIcon,
} from "lucide-react";

type Rung = "won" | "missed" | "next" | "locked";

export function rungsOf(daily: DailyStatus): Rung[] {
    return daily.rewards.attempts.map((_, i) => {
        const attempt = i + 1;
        if (daily.solved && daily.solvedAttempt === attempt) return "won";
        if (attempt <= daily.attempts.used) return "missed";
        if (!daily.solved && attempt === daily.attempts.used + 1) return "next";
        return "locked";
    });
}

const RUNG_LABEL: Record<Rung, string> = {
    won: "Won",
    missed: "Missed",
    next: "Up next",
    locked: "",
};

const n = (value: number) => value.toLocaleString("en");

function PrizeLadder({ daily }: { daily: DailyStatus }) {
    const rungs = rungsOf(daily);
    return (
        <ol className="grid grid-cols-3 gap-2" aria-label="Coins for each attempt">
            {daily.rewards.attempts.map((coins, i) => {
                const rung = rungs[i] ?? "locked";
                return (
                    <li
                        key={i}
                        className={cn(
                            "relative flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition-colors",
                            rung === "won" &&
                                "border-gold bg-gold/15 shadow-[0_0_30px_-8px_rgb(232_182_90/70%)]",
                            rung === "next" && "border-gold/60 bg-gold/[0.08]",
                            rung === "missed" && "border-white/5 bg-white/[0.02] opacity-45",
                            rung === "locked" && "border-white/10 bg-white/[0.03]"
                        )}
                    >
                        {rung === "won" ? (
                            <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-gold text-black">
                                <CheckIcon className="size-3.5" strokeWidth={3} />
                            </span>
                        ) : null}
                        <Coin
                            tier={tierFor(i)}
                            size={34}
                            className={cn(rung === "missed" && "grayscale")}
                        />
                        <span className="grid leading-tight">
                            <span className="text-base font-bold tabular-nums">{n(coins)}</span>
                            <span className="text-[0.65rem] text-muted-foreground uppercase">
                                Try {i + 1}
                                {RUNG_LABEL[rung] ? (
                                    <span
                                        className={cn(
                                            "font-semibold",
                                            rung === "missed" ? "" : "text-gold"
                                        )}
                                    >
                                        {" "}
                                        · {RUNG_LABEL[rung]}
                                    </span>
                                ) : null}
                            </span>
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

function SpeedBonus({ daily }: { daily: DailyStatus }) {
    const { speedBonus, fullSpeedSeconds, noSpeedSeconds } = daily.rewards;
    const earned = daily.reward?.speed;
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-3 py-2">
            <ZapIcon className="size-4 shrink-0 text-gold" aria-hidden="true" />
            <div className="grid min-w-0 flex-1 gap-1">
                <p className="text-xs">
                    <span className="font-semibold">Speed bonus up to +{n(speedBonus)}</span>
                    <span className="text-muted-foreground">
                        {" "}
                        · full under {fullSpeedSeconds}s, gone at {formatMs(noSpeedSeconds * 1000)}
                    </span>
                </p>
                <span
                    aria-hidden="true"
                    className="h-1.5 rounded-full bg-[linear-gradient(90deg,#e8b65a,#e8b65a_10%,rgb(232_182_90/15%))]"
                />
            </div>
            {earned !== undefined ? (
                <span className="text-sm font-bold text-gold tabular-nums">+{n(earned)}</span>
            ) : null}
        </div>
    );
}

type ShareProps = { onShare: () => void; shared: string | null };

function ShareButton({ onShare, shared }: ShareProps) {
    return (
        <div className="grid gap-1">
            <Button size="lg" className={PRIMARY_BUTTON} onClick={onShare}>
                <Share2Icon data-icon="inline-start" /> Share result
            </Button>
            {shared ? <p className="text-center text-xs text-success">{shared}</p> : null}
        </div>
    );
}

function Breakdown({ daily }: { daily: DailyStatus }) {
    const reward = daily.reward;
    if (!reward) return null;
    const parts = [
        { label: `Try ${daily.solvedAttempt}`, coins: reward.base },
        { label: "Speed", coins: reward.speed },
        { label: `Streak day ${reward.streakDay}`, coins: reward.streak },
    ];
    return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {parts.map((part) => (
                <span
                    key={part.label}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5"
                >
                    {part.label} <span className="font-semibold text-gold">+{n(part.coins)}</span>
                </span>
            ))}
            {reward.shield ? (
                <span className="flex items-center gap-1 rounded-full border border-sky-300/40 bg-sky-300/10 px-2 py-0.5 text-sky-200">
                    <ShieldIcon className="size-3" aria-hidden="true" /> +1 Shield
                </span>
            ) : null}
        </div>
    );
}

function SolvedPanel({ daily, onShare, shared }: { daily: DailyStatus } & ShareProps) {
    return (
        <div className="grid gap-2.5 rounded-2xl border border-success/30 bg-success/[0.07] p-3.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="flex items-center gap-1.5 font-semibold text-success">
                    <CheckIcon className="size-4" strokeWidth={3} /> Deal closed
                </span>
                <span className="text-sm text-muted-foreground">
                    Try {daily.solvedAttempt} · {formatMs(daily.solvedMs ?? 0)}
                </span>
                {daily.coinsEarned ? (
                    <span className="ml-auto flex items-center gap-1.5 text-lg font-bold text-gold tabular-nums">
                        <Coin size={22} /> +{n(daily.coinsEarned)}
                    </span>
                ) : null}
            </div>
            <Breakdown daily={daily} />
            <pre className="rounded-xl border border-white/5 bg-black/50 px-3 py-2 font-sans text-[0.8rem] leading-relaxed whitespace-pre-wrap text-foreground/90">
                {shareText(daily)}
            </pre>
            <ShareButton onShare={onShare} shared={shared} />
        </div>
    );
}

type CardProps = ShareProps & {
    daily: DailyStatus;
    busy: boolean;
    error: string | null;
    onStart: () => void;
};

function Action({ daily, busy, onStart, onShare, shared }: Omit<CardProps, "error">) {
    if (daily.solved) return <SolvedPanel daily={daily} onShare={onShare} shared={shared} />;
    if (daily.attempts.used >= daily.attempts.max)
        return (
            <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-muted-foreground">
                <p>
                    <span className="font-semibold text-foreground">Out of attempts.</span> This one
                    got away. A fresh deal and new Coins arrive tomorrow.
                </p>
                <ShareButton onShare={onShare} shared={shared} />
            </div>
        );
    const next = daily.rewards.attempts[daily.attempts.used] ?? 0;
    return (
        <Button
            size="lg"
            className={cn(PRIMARY_BUTTON, "h-12 text-base")}
            disabled={busy}
            onClick={onStart}
        >
            {busy ? <Loader2Icon className="animate-spin" /> : null}
            {daily.attempts.used === 0 ? "Start today's deal" : "Try again"}
            <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 text-sm">
                <Coin size={16} tier={tierFor(daily.attempts.used)} /> {n(next)}+
            </span>
        </Button>
    );
}

const dateOf = (day: string) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "UTC",
    });

export function DailyCard({ daily, error, ...action }: CardProps) {
    return (
        <section
            aria-labelledby="daily-goal"
            className="relative grid content-start gap-4 overflow-hidden rounded-3xl border border-gold/30 bg-[linear-gradient(160deg,rgb(40_30_12/88%),rgb(11_11_11/90%)_55%)] p-5 shadow-[0_40px_120px_-40px_rgb(232_182_90/35%)] backdrop-blur-sm sm:p-6"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
                    #{daily.number} · {dateOf(daily.day)}
                </p>
                <p className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-xs text-muted-foreground">
                    <TimerResetIcon className="size-3.5" aria-hidden="true" />
                    Next deal in{" "}
                    <Countdown
                        deadline={Date.parse(daily.resetsAt)}
                        format="clock"
                        className="font-semibold text-foreground tabular-nums"
                    />
                </p>
            </div>
            <div className="grid gap-1">
                <h2 id="daily-goal" className="font-heading text-2xl font-semibold tracking-tight">
                    {goalText(daily.puzzle.goal)}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                    {daily.puzzle.brief}
                </p>
            </div>
            <PrizeLadder daily={daily} />
            <SpeedBonus daily={daily} />
            {error ? (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            ) : null}
            <Action daily={daily} {...action} />
        </section>
    );
}
