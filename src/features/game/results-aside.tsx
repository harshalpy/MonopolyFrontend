"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/asset-image";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";

type CoinTable = { entry: number; pot: number };

export function CoinOutcome({
    coinTable,
    won,
    winners,
}: {
    coinTable: CoinTable;
    won: boolean;
    winners: number;
}) {
    const share = Math.floor(coinTable.pot / Math.max(1, winners));
    return (
        <p
            className={cn(
                "inline-flex items-center gap-2 justify-self-start rounded-full border px-3 py-1 text-sm font-bold tabular-nums",
                won
                    ? "border-gold/50 bg-gold/15 text-gold"
                    : "border-white/15 bg-white/5 text-muted-foreground"
            )}
        >
            <AssetImage src="/coins/gold.png" alt="" width={20} height={20} />
            {won
                ? `+${share.toLocaleString("en")} Coins collected`
                : `−${coinTable.entry.toLocaleString("en")} Coins entry (a Shield gives it back)`}
        </p>
    );
}

type NextGameProps = {
    isHost: boolean;
    onPlayAgain: () => void;
    coinTable?: CoinTable | undefined;
};

function NextGame({ isHost, onPlayAgain, coinTable }: NextGameProps) {
    const back = (
        <Button
            variant="outline"
            size="lg"
            className="h-12 rounded-xl border-white/20 bg-black/40 px-6 backdrop-blur-md"
            asChild
        >
            <Link href="/play">Back to Play</Link>
        </Button>
    );
    if (coinTable)
        return (
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <Button className={cn(PRIMARY_BUTTON, "h-12 w-full text-base")} asChild>
                    <Link href="/coin-tables">Find another table</Link>
                </Button>
                {back}
            </div>
        );
    return (
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
            {isHost ? (
                <Button
                    className={cn(PRIMARY_BUTTON, "h-12 w-full text-base")}
                    onClick={onPlayAgain}
                >
                    Play again
                </Button>
            ) : (
                <p className="flex items-center text-sm text-white/65">
                    Waiting for the host to start another match.
                </p>
            )}
            {back}
        </div>
    );
}

export function NextGameAside({ youWon, ...next }: NextGameProps & { youWon: boolean }) {
    return (
        <aside className="relative flex min-h-[14rem] flex-col justify-end overflow-hidden border-t border-white/10 md:min-h-0 md:border-t-0 md:border-l md:border-white/10">
            <AssetImage
                src="/illustrations/modes/party.jpg"
                alt=""
                fill
                priority
                sizes="(min-width: 768px) 420px, 100vw"
                className="object-cover object-center"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-[#050505] via-[#050505]/75 via-40% to-[#050505]/25"
            />
            <div aria-hidden="true" className="felt-texture absolute inset-0 opacity-30" />

            <div className="relative z-10 grid gap-4 p-6 sm:p-8">
                <div className="flex items-center gap-2.5">
                    <AssetImage
                        src="/brand/logo-mark.png"
                        alt=""
                        width={32}
                        height={32}
                        className="rounded-lg ring-1 ring-gold/40"
                    />
                    <span className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">
                        Deal Empire
                    </span>
                </div>
                <div className="grid gap-1">
                    <p className="text-xl font-semibold tracking-tight sm:text-2xl">
                        {youWon ? "Keep the streak going" : "Start a new game"}
                    </p>
                    <p className="text-sm text-white/70">
                        Shuffle up, deal again, and build the next empire.
                    </p>
                </div>
                <NextGame {...next} />
            </div>
        </aside>
    );
}
