"use client";

import { SeatTile } from "./seat-tile";
import { readyOf } from "./lobby-rules";
import type { RoomConnection } from "./room-connection";
import type { Room, RoomOptions } from "@/schemas/game";

export function SeatList({
    room,
    youId,
    isHost,
    options,
    connection,
}: {
    room: Room;
    youId: string;
    isHost: boolean;
    options: RoomOptions;
    connection: RoomConnection;
}) {
    const openCount = Math.max(0, room.settings.maxPlayers - room.seats.length);
    return (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {room.seats.map((seat) => (
                <SeatTile
                    key={seat.seat}
                    name={seat.name}
                    image={seat.image}
                    isBot={seat.kind === "bot"}
                    botLevel={seat.botLevel}
                    isHost={seat.playerId === room.hostId}
                    isYou={seat.playerId === youId}
                    canRemove={isHost && seat.playerId !== youId}
                    ready={readyOf(room, options, seat)}
                    onRemove={() => connection.send({ type: "room.removeSeat", seat: seat.seat })}
                />
            ))}
            {Array.from({ length: openCount }, (_, i) => (
                <li
                    key={`empty-${i}`}
                    className="flex min-h-[4.5rem] items-center gap-3 rounded-xl border border-dashed border-white/12 bg-white/[0.015] px-3.5 py-3"
                >
                    <span
                        aria-hidden="true"
                        className="grid size-9 place-items-center rounded-full border border-dashed border-white/15 text-xs text-muted-foreground/45"
                    >
                        {room.seats.length + i + 1}
                    </span>
                    <div>
                        <p className="text-sm text-muted-foreground">Open seat</p>
                        <p className="text-xs text-muted-foreground/55">Waiting for a player</p>
                    </div>
                </li>
            ))}
        </ul>
    );
}
