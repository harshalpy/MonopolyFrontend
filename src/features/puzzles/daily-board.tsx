import { Coin } from "./coin";
import { cn } from "@/lib/utils";
import { formatMs } from "./puzzle-text";
import { TrophyIcon } from "lucide-react";
import { PlayerAvatar } from "@/components/player-avatar";
import type { LeaderboardEntry, Leaderboard as Board } from "@/schemas/puzzles";

const MEDAL = [
    "bg-[linear-gradient(135deg,#f5d58a,#c9922f)] text-black",
    "bg-[linear-gradient(135deg,#e5e7eb,#9ca3af)] text-black",
    "bg-[linear-gradient(135deg,#e2a77a,#9a5b32)] text-black",
];

function Avatar({ entry }: { entry: LeaderboardEntry }) {
    return (
        <PlayerAvatar
            name={entry.name}
            image={entry.image}
            size={28}
            className="size-7 text-xs font-bold ring-1 ring-white/15"
            fallbackClassName="bg-gold/20 text-gold"
        />
    );
}

function BoardRow({ entry }: { entry: LeaderboardEntry }) {
    return (
        <li
            className={cn(
                "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm",
                entry.you
                    ? "border-gold/45 bg-gold/[0.09] shadow-[inset_0_1px_0_rgb(255_255_255/6%),0_0_24px_-10px_rgb(232_182_90/55%)]"
                    : "border-white/[0.06] bg-white/[0.03]"
            )}
        >
            <span
                className={cn(
                    "grid h-6 min-w-6 shrink-0 place-items-center rounded-full px-1 text-xs font-bold tabular-nums",
                    MEDAL[entry.rank - 1] ?? "bg-white/8 text-muted-foreground"
                )}
            >
                {entry.rank}
            </span>
            <Avatar entry={entry} />
            <span className="min-w-0 flex-1 truncate font-medium">
                {entry.name}
                {entry.you ? (
                    <span className="ml-2 rounded-full border border-gold/40 px-1.5 py-px align-middle text-[0.6rem] font-bold tracking-wider text-gold uppercase">
                        You
                    </span>
                ) : null}
            </span>
            <span className="grid justify-items-end text-xs leading-tight tabular-nums">
                <span
                    className="flex items-center gap-1 text-sm font-bold text-gold"
                    aria-label={`won ${entry.coins.toLocaleString("en")} Coins`}
                >
                    <Coin size={16} />+{entry.coins.toLocaleString("en")}
                </span>
                <span className="text-muted-foreground">
                    {entry.attempts} {entry.attempts === 1 ? "try" : "tries"} · {formatMs(entry.ms)}
                </span>
            </span>
        </li>
    );
}

export function Leaderboard({ board }: { board: Board }) {
    return (
        <section
            aria-labelledby="board-title"
            className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-5 backdrop-blur-sm"
        >
            <div className="flex items-center justify-between">
                <h2 id="board-title" className="flex items-center gap-2 font-semibold">
                    <TrophyIcon className="size-4 text-gold" aria-hidden="true" /> Today&apos;s best
                </h2>
                <span className="text-xs text-muted-foreground">
                    {board.solvers} {board.solvers === 1 ? "solver" : "solvers"}
                </span>
            </div>
            {board.entries.length === 0 ? (
                <div className="grid justify-items-center gap-2 rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center">
                    <TrophyIcon className="size-6 text-muted-foreground" aria-hidden="true" />
                    <p className="text-sm text-muted-foreground">
                        Nobody has solved today&apos;s deal yet. Be the first.
                    </p>
                </div>
            ) : (
                <ol className="grid content-start gap-2">
                    {board.entries.map((entry) => (
                        <BoardRow key={entry.rank} entry={entry} />
                    ))}
                    {board.me ? (
                        <>
                            <li
                                aria-hidden="true"
                                className="text-center text-xs text-muted-foreground"
                            >
                                · · ·
                            </li>
                            <BoardRow entry={board.me} />
                        </>
                    ) : null}
                </ol>
            )}
        </section>
    );
}
