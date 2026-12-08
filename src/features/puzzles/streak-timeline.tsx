import { Coin } from "./coin";
import { cn } from "@/lib/utils";
import type { DailyStreak } from "@/schemas/puzzles";
import { FlameIcon, CheckIcon, ShieldIcon } from "lucide-react";

const short = (coins: number) => (coins >= 1000 ? `${coins / 1000}k` : String(coins));

export function StreakTimeline({ streak }: { streak: DailyStreak }) {
    const reached = streak.timeline.filter(
        (s) => s.status === "claimed" || s.status === "earned"
    ).length;
    const progress = streak.timeline.length > 1 ? reached / (streak.timeline.length - 1) : 0;
    return (
        <section
            aria-labelledby="streak-title"
            className="grid gap-4 rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-5 backdrop-blur-sm"
        >
            <div className="flex items-center justify-between gap-3">
                <h2 id="streak-title" className="flex items-center gap-2 font-semibold">
                    <FlameIcon className="size-4 text-coral" aria-hidden="true" /> Daily streak
                </h2>
                <span className="rounded-full bg-coral/15 px-2.5 py-0.5 text-xs font-semibold text-coral tabular-nums">
                    {streak.current} {streak.current === 1 ? "day" : "days"}
                </span>
            </div>
            <ol className="relative grid grid-cols-7 gap-1" aria-label="Streak rewards by day">
                <span
                    aria-hidden="true"
                    className="absolute top-4 right-[7%] left-[7%] h-0.5 rounded-full bg-white/10"
                />
                <span
                    aria-hidden="true"
                    className="absolute top-4 left-[7%] h-0.5 rounded-full bg-gold transition-all"
                    style={{ width: `${Math.min(1, progress) * 86}%` }}
                />
                {streak.timeline.map((slot) => (
                    <li
                        key={slot.day}
                        className="relative grid justify-items-center gap-1 text-center"
                        aria-label={`Day ${slot.day}: ${slot.coins} Coins${slot.shield ? " and a Shield" : ""}, ${slot.status}`}
                    >
                        <span
                            className={cn(
                                "relative grid size-8 place-items-center rounded-full border text-xs font-bold",
                                slot.status === "claimed" && "border-gold bg-gold text-black",
                                slot.status === "earned" &&
                                    "border-gold bg-gold text-black shadow-[0_0_18px_rgb(232_182_90/80%)]",
                                slot.status === "today" &&
                                    "animate-pulse border-gold bg-black text-gold ring-2 ring-gold/40",
                                slot.status === "upcoming" &&
                                    "border-white/15 bg-black text-muted-foreground"
                            )}
                        >
                            {slot.status === "claimed" || slot.status === "earned" ? (
                                <CheckIcon className="size-4" strokeWidth={3} />
                            ) : (
                                slot.day
                            )}
                            {slot.shield ? (
                                <ShieldIcon
                                    className="absolute -top-1.5 -right-1.5 size-3.5 fill-sky-300 text-sky-300"
                                    aria-hidden="true"
                                />
                            ) : null}
                        </span>
                        <span className="flex items-center gap-0.5 text-[0.7rem] font-semibold tabular-nums">
                            <Coin size={12} />
                            {short(slot.coins)}
                        </span>
                        <span
                            className={cn(
                                "text-[0.6rem] uppercase",
                                slot.status === "today"
                                    ? "font-bold text-gold"
                                    : "text-muted-foreground"
                            )}
                        >
                            {slot.status === "today" ? "Today" : `Day ${slot.day}`}
                        </span>
                    </li>
                ))}
            </ol>
            <p className="text-xs text-muted-foreground">
                {streak.solvedToday
                    ? "Streak bonus banked. Come back tomorrow for the next day."
                    : "Solve today to claim it. Miss a day and the streak starts over."}{" "}
                <ShieldIcon
                    className="inline size-3 fill-sky-300 text-sky-300"
                    aria-hidden="true"
                />{" "}
                days add a No-Coin-Loss Shield.
            </p>
        </section>
    );
}
