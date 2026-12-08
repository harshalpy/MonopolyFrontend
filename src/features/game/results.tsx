"use client";

import { cn } from "@/lib/utils";
import { Confetti } from "./confetti";
import { TrophyIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { PlayerDetails } from "./table/player-details";
import { CoinOutcome, NextGameAside } from "./results-aside";
import { WinnerBlock, StandingChip } from "./results-standings";
import type { SeatInfo, SeatView, MatchResult, PublicPlayer } from "./game-types";
import { useLikes, LikeButton, type LikesState } from "@/features/profile/like-players";
import "./game-motion.css";

const seatOf = (seats: SeatInfo[], seat: number) => seats.find((s) => s.seat === seat);

function likeFor(seat: SeatInfo | undefined, youSeat: number, likes: LikesState): ReactNode {
    if (!likes.signedIn || !seat?.playerId || seat.isBot || seat.seat === youSeat) return null;
    return <LikeButton playerId={seat.playerId} name={seat.name} state={likes} />;
}

type ResultsProps = {
    result: MatchResult;
    players: PublicPlayer[];
    seats: SeatInfo[];
    goals: SeatView["goals"];
    youSeat: number;
    isHost: boolean;
    onPlayAgain: () => void;
    coinTable?: { entry: number; pot: number } | undefined;
};

const PANEL =
    "relative w-full max-w-5xl overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0b0b0b]/90 shadow-[0_40px_120px_-30px_rgb(0_0_0/90%),0_0_0_1px_rgb(232_182_90/8%)] backdrop-blur-xl";

function ResultsHeader({
    result,
    goals,
    youWon,
    title,
    coinTable,
}: {
    result: MatchResult;
    goals: SeatView["goals"];
    youWon: boolean;
    title: string;
    coinTable: ResultsProps["coinTable"];
}) {
    const lead =
        result.reason === "goal"
            ? `${goals.setsToWin} sets · ${goals.cashToWin}M bank · both at once`
            : "Highest net worth when the clock ran out";
    return (
        <header className="grid gap-2">
            <span className="grid size-11 place-items-center rounded-full bg-gold text-[#1b1206] shadow-[0_0_40px_rgb(232_182_90/40%)] ring-2 ring-gold/30">
                <TrophyIcon className="size-5" aria-hidden="true" />
            </span>
            <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">
                {result.reason === "goal" ? "Empire complete" : "Time's up"}
            </p>
            <h1 className="text-balance text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                {title}
            </h1>
            <p className="text-sm text-muted-foreground">{lead}</p>
            {coinTable ? (
                <CoinOutcome
                    coinTable={coinTable}
                    won={youWon}
                    winners={result.winnerSeats.length}
                />
            ) : null}
        </header>
    );
}

export function Results({
    result,
    players,
    seats,
    goals,
    youSeat,
    isHost,
    onPlayAgain,
    coinTable,
}: ResultsProps) {
    const likes = useLikes();
    const [inspectSeat, setInspectSeat] = useState<number | null>(null);
    const nameOf = (seat: number) => seats[seat]?.name ?? `Seat ${seat}`;
    const playerOf = (seat: number) => players.find((p) => p.seat === seat);
    const openDetails = (seat: number) => {
        if (playerOf(seat)) setInspectSeat(seat);
    };
    const inspecting = inspectSeat != null ? playerOf(inspectSeat) : undefined;
    const youWon = result.winnerSeats.includes(youSeat);
    const winner = result.standings.find((s) => result.winnerSeats.includes(s.seat));
    const others = result.standings.filter((s) => !result.winnerSeats.includes(s.seat));
    const title = youWon
        ? "You built the empire!"
        : `${result.winnerSeats.map(nameOf).join(" & ")} wins!`;

    return (
        <main className="relative isolate grid min-h-[calc(100svh-4rem-1px)] w-full place-items-center overflow-x-clip px-3 py-4 sm:px-5 md:h-[calc(100svh-4rem-1px)] md:overflow-hidden">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(232_182_90/16%),transparent_70%),radial-gradient(ellipse_50%_40%_at_90%_100%,rgb(79_174_138/8%),transparent_70%)]"
            />
            <div aria-hidden="true" className="felt-texture absolute inset-0 -z-10 opacity-20" />
            <Confetti intense />

            <div
                className={cn(
                    PANEL,
                    "animate-pop relative z-10 grid md:max-h-full md:grid-cols-[1.1fr_0.95fr] 2xl:max-w-6xl"
                )}
            >
                <div
                    aria-hidden="true"
                    className="absolute inset-x-10 top-0 z-10 h-px bg-linear-to-r from-transparent via-gold/50 to-transparent"
                />

                <section className="relative flex min-h-0 flex-col gap-5 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
                    <ResultsHeader
                        result={result}
                        goals={goals}
                        youWon={youWon}
                        title={title}
                        coinTable={coinTable}
                    />

                    {winner ? (
                        <WinnerBlock
                            standing={winner}
                            seat={seatOf(seats, winner.seat)}
                            name={nameOf(winner.seat)}
                            you={winner.seat === youSeat}
                            goals={goals}
                            action={likeFor(seatOf(seats, winner.seat), youSeat, likes)}
                            onOpen={
                                playerOf(winner.seat) ? () => openDetails(winner.seat) : undefined
                            }
                        />
                    ) : null}

                    {others.length > 0 ? (
                        <section aria-labelledby="standings-title" className="grid gap-2">
                            <h2
                                id="standings-title"
                                className="text-[0.65rem] font-semibold tracking-[0.22em] text-muted-foreground uppercase"
                            >
                                How everyone finished
                            </h2>
                            <ol className="grid gap-2">
                                {others.map((standing) => (
                                    <StandingChip
                                        key={standing.seat}
                                        rank={result.standings.indexOf(standing) + 1}
                                        standing={standing}
                                        seat={seatOf(seats, standing.seat)}
                                        name={nameOf(standing.seat)}
                                        you={standing.seat === youSeat}
                                        goals={goals}
                                        action={likeFor(
                                            seatOf(seats, standing.seat),
                                            youSeat,
                                            likes
                                        )}
                                        onOpen={
                                            playerOf(standing.seat)
                                                ? () => openDetails(standing.seat)
                                                : undefined
                                        }
                                    />
                                ))}
                            </ol>
                        </section>
                    ) : null}
                </section>

                <NextGameAside
                    youWon={youWon}
                    isHost={isHost}
                    onPlayAgain={onPlayAgain}
                    coinTable={coinTable}
                />
            </div>

            {inspecting ? (
                <PlayerDetails
                    open
                    onOpenChange={(open) => {
                        if (!open) setInspectSeat(null);
                    }}
                    player={inspecting}
                    seat={seatOf(seats, inspecting.seat)}
                    goals={goals}
                />
            ) : null}
        </main>
    );
}
