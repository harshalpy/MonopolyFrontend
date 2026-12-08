"use client";

import { cn } from "@/lib/utils";
import { SeatList } from "./seat-list";
import { TeamSeats } from "./team-seats";
import { LOBBY_PANEL } from "./lobby-panel";
import { Button } from "@/components/ui/button";
import { readyOf, startBlocker } from "./lobby-rules";
import type { RoomConnection } from "./room-connection";
import type { Room, RoomOptions } from "@/schemas/game";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { BOT_LEVEL_LABEL, type BotLevelId } from "./bot-level";
import { BotIcon, UsersIcon, CheckIcon, HourglassIcon } from "lucide-react";

type BotLevel = RoomOptions["botLevels"]["default"];

type TableCardProps = {
    room: Room;
    youId: string;
    options: RoomOptions;
    connection: RoomConnection;
};

export function TableCard({ room, youId, options, connection }: TableCardProps) {
    const isHost = room.hostId === youId;
    const openCount = room.settings.maxPlayers - room.seats.length;
    return (
        <section className={cn(LOBBY_PANEL, "flex flex-col")}>
            <div
                aria-hidden="true"
                className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-gold/40 to-transparent"
            />
            <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
                <header className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-gold uppercase">
                            The table
                        </p>
                        <h2 className="text-2xl font-semibold tracking-tight">Who’s seated</h2>
                    </div>
                    <p className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-muted-foreground">
                        <UsersIcon className="size-3.5" aria-hidden="true" />
                        {room.seats.length}/{room.settings.maxPlayers}
                    </p>
                </header>

                {room.settings.teams ? (
                    <TeamSeats
                        room={room}
                        youId={youId}
                        isHost={isHost}
                        options={options}
                        connection={connection}
                    />
                ) : (
                    <SeatList
                        room={room}
                        youId={youId}
                        isHost={isHost}
                        options={options}
                        connection={connection}
                    />
                )}

                {isHost && openCount > 0 ? (
                    <BotPicker
                        levels={options.botLevels.options}
                        onAdd={(level) => connection.send({ type: "room.addBot", level })}
                    />
                ) : null}

                <div className="mt-auto grid gap-2 pt-1">
                    {isHost ? (
                        <StartControls
                            blocker={startBlocker(room, options)}
                            onStart={() => connection.send({ type: "room.start" })}
                        />
                    ) : (
                        <GuestControls
                            room={room}
                            youId={youId}
                            options={options}
                            connection={connection}
                        />
                    )}
                </div>
            </div>
        </section>
    );
}

function BotPicker({
    levels,
    onAdd,
}: {
    levels: readonly BotLevel[];
    onAdd: (level: BotLevel) => void;
}) {
    return (
        <div className="grid gap-2.5 rounded-xl border border-white/8 bg-white/[0.03] p-3.5">
            <div className="grid gap-0.5">
                <div className="flex items-center gap-2">
                    <BotIcon className="size-4 text-gold" aria-hidden="true" />
                    <p className="text-sm font-medium">Fill next seat with a bot</p>
                </div>
                <p className="pl-6 text-xs text-muted-foreground">
                    Harder bots steal more and keep Veto for big swings.
                </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {levels.map((level) => (
                    <button
                        key={level}
                        type="button"
                        aria-label={`Add ${BOT_LEVEL_LABEL[level as BotLevelId]} bot`}
                        className={cn(
                            "flex h-11 items-center justify-center rounded-lg border border-white/12",
                            "bg-[#0b0b0b]/70 px-2 text-sm font-semibold transition",
                            "hover:border-gold/35 hover:bg-gold/[0.06] focus-visible:ring-2 focus-visible:ring-gold/40 focus-visible:outline-none"
                        )}
                        onClick={() => onAdd(level)}
                    >
                        {BOT_LEVEL_LABEL[level as BotLevelId]}
                    </button>
                ))}
            </div>
        </div>
    );
}

function StartControls({ blocker, onStart }: { blocker: string | null; onStart: () => void }) {
    return (
        <>
            <Button
                type="button"
                size="lg"
                className={cn(PRIMARY_BUTTON, "h-12")}
                disabled={blocker !== null}
                onClick={onStart}
            >
                Start match
            </Button>
            <p role="status" className="text-center text-xs text-muted-foreground">
                {blocker ?? "Everyone's ready. Kick things off when you are."}
            </p>
        </>
    );
}

function GuestControls({ room, youId, options, connection }: TableCardProps) {
    const you = room.seats.find((seat) => seat.playerId === youId);
    const ready = you ? readyOf(room, options, you) : undefined;
    if (ready === undefined)
        return (
            <p className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3.5 text-center text-sm text-muted-foreground">
                Waiting for the host to start the match…
            </p>
        );
    return (
        <>
            <Button
                type="button"
                size="lg"
                aria-pressed={ready}
                className={cn(
                    "h-12 rounded-xl text-[0.95rem] font-semibold",
                    ready
                        ? "border border-emerald/50 bg-emerald/15 text-emerald hover:bg-emerald/20"
                        : PRIMARY_BUTTON
                )}
                onClick={() => connection.send({ type: "room.ready", ready: !ready })}
            >
                {ready ? <CheckIcon data-icon="inline-start" /> : null}
                {ready ? "You're ready" : "I'm ready"}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <HourglassIcon className="size-3.5" aria-hidden="true" />
                {ready
                    ? "Waiting for the host to start. Tap again if you need a moment."
                    : "Let the host know you're set to play."}
            </p>
        </>
    );
}
