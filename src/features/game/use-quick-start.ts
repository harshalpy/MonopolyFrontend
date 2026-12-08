"use client";

import { useRef, useEffect } from "react";
import type { Room } from "@/schemas/game";
import { useSearchParams } from "next/navigation";
import type { RoomConnection } from "./room-connection";

const LEVELS = ["easy", "normal", "shark"] as const;

const isFreshLobby = (room: Room | null, youId: string | null) =>
    room !== null &&
    youId !== null &&
    room.hostId === youId &&
    room.status === "lobby" &&
    !room.matchId;

export function useQuickStart(connection: RoomConnection, room: Room | null, youId: string | null) {
    const params = useSearchParams();
    const started = useRef(false);
    useEffect(() => {
        const bots = Number(params.get("quick") ?? 0);
        const level = LEVELS.find((l) => l === params.get("level")) ?? "normal";
        if (started.current || bots <= 0 || !isFreshLobby(room, youId)) return;
        started.current = true;
        for (let i = 0; i < bots; i++) connection.send({ type: "room.addBot", level });
        connection.send({ type: "room.start" });
    }, [room, youId, params, connection]);
}
