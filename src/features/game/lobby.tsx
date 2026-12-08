"use client";

import { RoomComms } from "./room-comms";
import { TableCard } from "./lobby-table";
import { InviteCard } from "./lobby-invite";
import type { RoomConnection } from "./room-connection";
import type { Room, RoomOptions } from "@/schemas/game";

type LobbyProps = { room: Room; youId: string; options: RoomOptions; connection: RoomConnection };

export function Lobby({ room, youId, options, connection }: LobbyProps) {
    return (
        <div className="site-container relative grid gap-5 text-left lg:grid-cols-2 lg:items-stretch xl:grid-cols-[1.05fr_1.05fr_0.9fr]">
            <div
                aria-hidden="true"
                className="felt-texture pointer-events-none absolute inset-0 -z-10 rounded-[2rem] opacity-25"
            />
            <InviteCard room={room} />
            <TableCard room={room} youId={youId} options={options} connection={connection} />
            <RoomComms
                connection={connection}
                youId={youId}
                className="min-h-[22rem] lg:col-span-2 xl:col-span-1 xl:min-h-[22rem]"
            />
        </div>
    );
}
