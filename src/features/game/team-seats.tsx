"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { SeatTile } from "./seat-tile";
import { readyOf } from "./lobby-rules";
import { Button } from "@/components/ui/button";
import { ArrowLeftRightIcon } from "lucide-react";
import type { RoomConnection } from "./room-connection";
import type { Room, RoomOptions } from "@/schemas/game";

type Seat = Room["seats"][number];
type Team = 0 | 1;

const TEAMS: { team: Team; name: string; tint: string; label: string }[] = [
    { team: 0, name: "Team A", tint: "border-gold/30 bg-gold/[0.04]", label: "text-gold" },
    { team: 1, name: "Team B", tint: "border-sky-300/30 bg-sky-300/[0.04]", label: "text-sky-300" },
];
const TEAM_SIZE = 2;

type TeamSeatsProps = {
    room: Room;
    youId: string;
    isHost: boolean;
    options: RoomOptions;
    connection: RoomConnection;
};

export function TeamSeats({ room, youId, isHost, options, connection }: TeamSeatsProps) {
    const [moving, setMoving] = useState<Seat | null>(null);
    const you = room.seats.find((s) => s.playerId === youId);
    const teamOf = (seat: Seat): Team => seat.team ?? (seat.seat % 2 === 0 ? 0 : 1);
    const membersOf = (team: Team) => room.seats.filter((s) => teamOf(s) === team);

    function startMove(seat: Seat) {
        const target: Team = teamOf(seat) === 0 ? 1 : 0;
        if (membersOf(target).length < TEAM_SIZE) {
            connection.send({ type: "room.moveSeat", seat: seat.seat, team: target });
            return;
        }
        setMoving(seat);
    }

    function swapWith(seat: Seat) {
        if (!moving) return;
        connection.send({
            type: "room.moveSeat",
            seat: moving.seat,
            team: teamOf(seat),
            swapWith: seat.seat,
        });
        setMoving(null);
    }

    return (
        <div className="grid gap-2">
            {moving ? (
                <p
                    role="status"
                    className="flex items-center justify-between gap-2 rounded-lg border border-sky-300/40 bg-sky-300/[0.06] px-3 py-2 text-xs"
                >
                    <span>
                        Pick who swaps places with <strong>{moving.name}</strong>.
                    </span>
                    <button
                        type="button"
                        className="font-semibold text-muted-foreground hover:text-foreground"
                        onClick={() => setMoving(null)}
                    >
                        Cancel
                    </button>
                </p>
            ) : null}
            <div className="grid gap-3">
                {TEAMS.map(({ team, name, tint, label }) => {
                    const members = membersOf(team);
                    return (
                        <section
                            key={team}
                            aria-label={name}
                            className={cn(
                                "grid min-w-0 content-start gap-2 rounded-2xl border p-2.5",
                                tint
                            )}
                        >
                            <h3
                                className={cn(
                                    "flex items-center justify-between px-1 text-xs font-semibold tracking-[0.18em] uppercase",
                                    label
                                )}
                            >
                                {name}
                                {you && teamOf(you) === team ? (
                                    <span className="text-[0.65rem] tracking-wider text-muted-foreground normal-case">
                                        Your team
                                    </span>
                                ) : null}
                            </h3>
                            <ul className="grid gap-2">
                                {members.map((seat) => (
                                    <SeatTile
                                        key={seat.seat}
                                        name={seat.name}
                                        image={seat.image}
                                        isBot={seat.kind === "bot"}
                                        botLevel={seat.botLevel}
                                        isHost={seat.playerId === room.hostId}
                                        isYou={seat.playerId === youId}
                                        selected={moving?.seat === seat.seat}
                                        canRemove={isHost && seat.playerId !== youId}
                                        ready={readyOf(room, options, seat)}
                                        onRemove={() =>
                                            connection.send({
                                                type: "room.removeSeat",
                                                seat: seat.seat,
                                            })
                                        }
                                        action={
                                            isHost ? (
                                                <SeatAction
                                                    seat={seat}
                                                    sameTeam={
                                                        moving ? teamOf(moving) === team : null
                                                    }
                                                    onMove={() => startMove(seat)}
                                                    onSwap={() => swapWith(seat)}
                                                />
                                            ) : null
                                        }
                                    />
                                ))}
                                {Array.from(
                                    { length: Math.max(0, TEAM_SIZE - members.length) },
                                    (_, i) => (
                                        <li
                                            key={`open-${i}`}
                                            className="flex min-h-[4.5rem] items-center rounded-xl border border-dashed border-white/12 bg-white/[0.015] px-3.5 py-3 text-sm text-muted-foreground"
                                        >
                                            Open seat
                                        </li>
                                    )
                                )}
                            </ul>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}

function SeatAction({
    seat,
    sameTeam,
    onMove,
    onSwap,
}: {
    seat: Seat;
    sameTeam: boolean | null;
    onMove: () => void;
    onSwap: () => void;
}) {
    if (sameTeam === false)
        return (
            <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 shrink-0 border-sky-300/50 text-sky-300"
                onClick={onSwap}
            >
                Swap
            </Button>
        );
    if (sameTeam) return null;
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="shrink-0 text-muted-foreground hover:text-foreground"
            aria-label={`Move ${seat.name} to the other team`}
            title="Switch team"
            onClick={onMove}
        >
            <ArrowLeftRightIcon />
        </Button>
    );
}
