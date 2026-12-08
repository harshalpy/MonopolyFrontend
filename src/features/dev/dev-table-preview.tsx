"use client";

import { Lobby } from "@/features/game/lobby";
import { Results } from "@/features/game/results";
import type { PreviewParams } from "./preview-params";
import { FIXTURE_CATALOGUE } from "./fixture-catalogue";
import { useMemo, useState, useSyncExternalStore } from "react";
import { RoomConnection } from "@/features/game/room-connection";
import { TableScreen } from "@/features/game/table/table-screen";
import { BackgroundMusic } from "@/features/game/background-music";
import { CatalogueProvider } from "@/features/game/catalogue-context";
import { FIXTURE_LOG, fixtureGame, fixtureResult } from "./fixture-game";
import { fixtureRoom, FIXTURE_YOU_ID, FIXTURE_OPTIONS, FIXTURE_ROOM_CODE } from "./fixture-room";

const noop = () => undefined;
const subscribeNever = () => noop;

export function DevTablePreview({ view, players, myTurn }: PreviewParams) {
    const mounted = useSyncExternalStore(
        subscribeNever,
        () => true,
        () => false
    );
    const [connection] = useState(() => new RoomConnection(FIXTURE_ROOM_CODE));
    const [now] = useState(Date.now);
    if (!mounted) return null;
    return (
        <CatalogueProvider catalogue={FIXTURE_CATALOGUE}>
            <BackgroundMusic>
                <PreviewView
                    view={view}
                    players={players}
                    myTurn={myTurn}
                    connection={connection}
                    now={now}
                />
            </BackgroundMusic>
        </CatalogueProvider>
    );
}

function PreviewView({
    view,
    players,
    myTurn,
    connection,
    now,
}: PreviewParams & { connection: RoomConnection; now: number }) {
    const game = useMemo(() => fixtureGame(players, myTurn, now), [players, myTurn, now]);
    if (view === "lobby")
        return (
            <main className="relative isolate grid flex-1 place-items-center px-4 py-6 sm:px-6 tall:py-8">
                <Lobby
                    room={fixtureRoom(players)}
                    youId={FIXTURE_YOU_ID}
                    options={FIXTURE_OPTIONS}
                    connection={connection}
                />
            </main>
        );
    if (view === "results")
        return (
            <Results
                result={fixtureResult(players, myTurn)}
                players={game.view.players}
                goals={game.view.goals}
                seats={game.seats}
                youSeat={0}
                isHost
                onPlayAgain={noop}
            />
        );
    return (
        <TableScreen
            code={FIXTURE_ROOM_CODE}
            game={game}
            log={FIXTURE_LOG}
            onIntent={noop}
            onBack={noop}
            emotes={{
                options: FIXTURE_OPTIONS.emotes.options,
                cooldownMs: FIXTURE_OPTIONS.emotes.cooldownMs,
                bySeat: {},
                send: noop,
            }}
        />
    );
}
