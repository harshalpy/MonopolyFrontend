"use client";

import { Hand } from "./hand";
import { cn } from "@/lib/utils";
import { CardHint } from "./card-hint";
import { PromptBar } from "./prompt-bar";
import { TableFelt } from "./table-felt";
import { useTableSfx } from "./table-sfx";
import { AwayDialog } from "./away-dialog";
import { PlayerTable } from "./player-table";
import { tableMovesOf } from "./table-moves";
import { ShortcutsHelp } from "./shortcuts-help";
import { TurnSpotlight } from "./turn-spotlight";
import { EndTurn, useEndTurnKey } from "./end-turn";
import { useTableMotion } from "./use-table-motion";
import { TeamBanner, teammateOf } from "./team-parts";
import { TablePiles, lastPlayOf } from "./table-piles";
import { YouNotice, useYouNotice } from "./you-notice";
import type { RoomConnection } from "../room-connection";
import { useState, useMemo, type ReactNode } from "react";
import { EmoteProvider, type TableEmotes } from "./emotes";
import { RoomHeader, TableChatButton } from "./table-header";
import { GuideCoach, GuideProvider, type Guide } from "./guide";
import type { Intent, EngineEvent, GamePayload, PublicPlayer } from "../game-types";
import "../game-motion.css";

type TableScreenProps = {
    code: string;
    game: GamePayload;
    log: EngineEvent[];
    onIntent: (intent: Intent) => void;
    onBack: () => void;
    header?: ReactNode;
    corner?: ReactNode;
    guide?: Guide | null;
    emotes?: TableEmotes | null;
    connection?: RoomConnection;
    youId?: string | null;
};

export function TableScreen({ guide = null, emotes = null, ...props }: TableScreenProps) {
    return (
        <GuideProvider value={guide}>
            <EmoteProvider value={emotes}>
                <TableBody {...props} guide={guide} />
            </EmoteProvider>
        </GuideProvider>
    );
}

function TableBody({
    code,
    game,
    log,
    onIntent,
    onBack,
    header,
    corner,
    guide,
    connection,
    youId,
}: Omit<TableScreenProps, "guide" | "emotes"> & { guide: Guide | null }) {
    const [discardPicks, setDiscardPicks] = useState<string[]>([]);
    useTableMotion(game);
    useTableSfx(game);
    const { view, seats } = game;
    const mySeat = seats[view.you.seat];
    const myTurn = view.turn.seat === view.you.seat && view.phase === "playing";
    const send = (intent: Intent) => {
        if (intent.kind === "discard") setDiscardPicks([]);
        onIntent(intent);
    };
    const toggle = (id: string) =>
        setDiscardPicks((picks) =>
            picks.includes(id) ? picks.filter((p) => p !== id) : [...picks, id]
        );
    const { opponents, activeOpponent, sideOpponents } = splitOpponents(view, myTurn);
    const moves = useMemo(() => tableMovesOf(game.legal), [game.legal]);
    useEndTurnKey(game, guide === null, () => send({ kind: "endTurn" }));
    const showEnd = myTurn && guide === null;
    // Drop the empty side rail in 2-player so the featured opponent stays centered.
    const showAside = sideOpponents.length > 0 || opponents.length === 0;

    return (
        <main
            data-full-width
            className={cn(
                "relative isolate flex h-[calc(100svh-4rem-1px)] min-h-0 flex-col gap-2 overflow-hidden p-2 sm:p-3",
                "2xl:gap-3 2xl:p-4",
                "big:h-[calc((100svh-4rem-1px)/1.125)] big:[zoom:1.125]",
                "huge:h-[calc((100svh-4rem-1px)/1.35)] huge:[zoom:1.35]",
                showEnd && "max-sm:pb-20"
            )}
        >
            <TableFelt />
            <TableChrome
                code={code}
                game={game}
                header={header}
                corner={corner}
                showEnd={showEnd}
                onEnd={() => send({ kind: "endTurn" })}
                connection={connection}
                youId={youId}
            />
            <TeamBanner game={game} />
            <OpponentsBoard
                game={game}
                log={log}
                showAside={showAside}
                opponents={opponents}
                activeOpponent={activeOpponent}
                sideOpponents={sideOpponents}
            />
            <YourArea
                game={game}
                log={log}
                guide={guide}
                moves={moves}
                discardPicks={discardPicks}
                onToggle={toggle}
                onIntent={send}
            />
            <AwayDialog open={mySeat?.away ?? false} onBack={onBack} />
        </main>
    );
}

function TableChrome({
    code,
    game,
    header,
    corner,
    showEnd,
    onEnd,
    connection,
    youId,
}: {
    code: string;
    game: GamePayload;
    header: ReactNode;
    corner: ReactNode;
    showEnd: boolean;
    onEnd: () => void;
    connection?: RoomConnection;
    youId?: string | null;
}) {
    return (
        <div className="relative z-30 flex items-center justify-between gap-2">
            <div className="min-w-0">{header ?? <RoomHeader code={code} game={game} />}</div>
            <div className="flex shrink-0 items-center gap-2">
                <TableChatButton connection={connection} youId={youId} />
                <ShortcutsHelp className="hidden sm:inline-flex" />
                {corner}
                <EndTurn
                    show={showEnd}
                    canAct={game.legal.length > 0}
                    playsLeft={game.view.turn.playsLeft}
                    onEnd={onEnd}
                />
            </div>
        </div>
    );
}

function playsLeftFor(view: GamePayload["view"], seat: number) {
    if (view.turn.seat !== seat || view.phase !== "playing") return null;
    return view.turn.playsLeft;
}

function OpponentsBoard({
    game,
    log,
    showAside,
    opponents,
    activeOpponent,
    sideOpponents,
}: {
    game: GamePayload;
    log: EngineEvent[];
    showAside: boolean;
    opponents: PublicPlayer[];
    activeOpponent: PublicPlayer | null;
    sideOpponents: PublicPlayer[];
}) {
    const { view, seats } = game;
    return (
        <div
            className={cn(
                "grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-hidden",
                showAside && "max-lg:grid-rows-[auto_minmax(0,1fr)]",
                showAside &&
                    "lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:gap-3"
            )}
        >
            <div
                className={cn(
                    "relative grid min-h-0 grid-cols-1 gap-3 overflow-y-auto overscroll-contain",
                    activeOpponent ? "items-center" : "content-start items-stretch",
                    showAside && activeOpponent && "sm:grid-cols-[auto_minmax(0,1fr)]"
                )}
            >
                <div
                    className={cn(
                        "hidden pl-1 sm:block",
                        !showAside && "absolute top-1/2 left-0 z-10 -translate-y-1/2"
                    )}
                >
                    <TablePiles
                        deckCount={view.deckCount}
                        play={lastPlayOf(log)}
                        seats={seats}
                        youSeat={view.you.seat}
                    />
                </div>
                <div
                    className={cn(
                        "relative flex min-h-0 min-w-0 flex-col items-center px-1",
                        activeOpponent ? "justify-center" : "justify-start"
                    )}
                >
                    <div className="flex w-max max-w-full flex-col items-center gap-3">
                        <TurnSpotlight game={game} />
                        {activeOpponent ? (
                            <OpponentBox
                                player={activeOpponent}
                                game={game}
                                playsLeft={playsLeftFor(view, activeOpponent.seat)}
                                featured
                            />
                        ) : null}
                    </div>
                </div>
            </div>
            {showAside ? (
                <SideOpponents game={game} opponents={opponents} sideOpponents={sideOpponents} />
            ) : null}
        </div>
    );
}

function SideOpponents({
    game,
    opponents,
    sideOpponents,
}: {
    game: GamePayload;
    opponents: PublicPlayer[];
    sideOpponents: PublicPlayer[];
}) {
    const empty = sideOpponents.length === 0 && opponents.length === 0;
    return (
        <aside
            aria-label="Other players"
            className="grid min-h-0 grid-cols-1 content-start gap-2 overflow-y-auto overscroll-contain pt-1 pb-3 sm:grid-cols-2 sm:pt-3 lg:grid-cols-1 lg:gap-3"
        >
            {sideOpponents.map((p) => (
                <OpponentBox
                    key={p.seat}
                    player={p}
                    game={game}
                    playsLeft={playsLeftFor(game.view, p.seat)}
                />
            ))}
            {empty ? (
                <p className="rounded-2xl border border-dashed border-white/12 px-3 py-6 text-center text-xs text-muted-foreground">
                    Waiting for other seats…
                </p>
            ) : null}
        </aside>
    );
}

export function splitOpponents(view: GamePayload["view"], myTurn: boolean) {
    const opponents = view.players.filter((p) => p.seat !== view.you.seat);
    const activeOpponent =
        !myTurn && (view.phase === "playing" || view.phase === "pending")
            ? (opponents.find((p) => p.seat === view.turn.seat) ?? null)
            : null;
    const sideOpponents = opponents.filter((p) => p.seat !== activeOpponent?.seat);
    return { opponents, activeOpponent, sideOpponents };
}

function OpponentBox({
    player,
    game,
    playsLeft,
    featured = false,
}: {
    player: PublicPlayer;
    game: GamePayload;
    playsLeft: number | null;
    featured?: boolean;
}) {
    const theirTurn = game.view.turn.seat === player.seat;
    return (
        <PlayerTable
            player={player}
            seat={game.seats[player.seat]}
            active={theirTurn}
            goals={game.view.goals}
            playsLeft={playsLeft}
            compact={!featured}
            showCards={featured}
            teammate={teammateOf(game) === player.seat ? "partner" : undefined}
        />
    );
}

type YourAreaProps = {
    game: GamePayload;
    log: EngineEvent[];
    guide: Guide | null;
    moves: ReturnType<typeof tableMovesOf>;
    discardPicks: string[];
    onToggle: (cardId: string) => void;
    onIntent: (intent: Intent) => void;
};

function YourArea({ game, log, guide, moves, discardPicks, onToggle, onIntent }: YourAreaProps) {
    const { view } = game;
    const me = view.players[view.you.seat];
    if (!me) return null;
    const myTurn = view.turn.seat === view.you.seat && view.phase === "playing";
    return (
        <section
            aria-label="Your area"
            className="grid shrink-0 grid-cols-1 items-end gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-3"
        >
            <div className="relative grid w-fit max-w-full min-w-0 grid-cols-1 content-end gap-2 pt-3">
                <div
                    data-your-notices
                    className="pointer-events-none absolute inset-x-0 bottom-full z-20 mb-3 flex w-full flex-col gap-2"
                >
                    <div className="pointer-events-auto flex w-full flex-col gap-2 empty:hidden">
                        <YourNotices
                            game={game}
                            log={log}
                            tips={guide === null}
                            prompt={view.prompts.length > 0 || view.phase === "pending"}
                            discardPicks={discardPicks}
                            onIntent={onIntent}
                        />
                    </div>
                </div>
                <PlayerTable
                    player={me}
                    seat={game.seats[view.you.seat]}
                    active={myTurn}
                    goals={view.goals}
                    playsLeft={myTurn ? view.turn.playsLeft : null}
                    showCards
                    turnRing={false}
                    teammate={partnerLabel(game)}
                    moves={moves}
                    onIntent={onIntent}
                />
            </div>
            <div className="grid min-w-0 grid-cols-1 content-end gap-1.5">
                {guide ? <TableTip guide={guide} /> : null}
                <Hand
                    game={game}
                    onIntent={onIntent}
                    discarding={view.prompts.some((p) => p.kind === "discard")}
                    discardPicks={discardPicks}
                    onToggleDiscard={onToggle}
                />
            </div>
        </section>
    );
}

function partnerLabel(game: GamePayload) {
    const mate = teammateOf(game);
    if (mate === null) return undefined;
    return { name: game.seats[mate]?.name ?? `Seat ${mate + 1}` };
}

function YourNotices({
    game,
    log,
    tips,
    prompt,
    discardPicks,
    onIntent,
}: {
    game: GamePayload;
    log: EngineEvent[];
    tips: boolean;
    prompt: boolean;
    discardPicks: string[];
    onIntent: (intent: Intent) => void;
}) {
    const notice = useYouNotice(log, game.seats, game.view.you.seat);
    // One banner at a time so the event log and card tip don't sit on top of each other.
    if (prompt)
        return (
            <PromptBar
                game={game}
                onIntent={onIntent}
                discardPicks={discardPicks}
                deadline={game.deadlines.promptEndsAt}
            />
        );
    if (notice) return <YouNotice notice={notice} />;
    if (tips) return <CardHint game={game} />;
    return null;
}

function TableTip({ guide }: { guide: Guide }) {
    return (
        <div className={cn("cardId" in guide.intent && "mb-14")}>
            <GuideCoach guide={guide} />
        </div>
    );
}
