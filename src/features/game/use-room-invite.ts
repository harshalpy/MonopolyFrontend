"use client";

import { ApiError } from "@/lib/api/client";
import { getRoomSummary } from "@/lib/api/rooms";
import type { PublicRoom } from "@/schemas/game";
import { hasDirectJoin, allowDirectJoin } from "./direct-join";
import { useState, useEffect, useSyncExternalStore } from "react";

type InviteStatus = "checking" | "confirm" | "unavailable" | "accepted";

const subscribeNever = () => () => undefined;

export function useRoomInvite(code: string, signedIn: boolean) {
    const direct = useSyncExternalStore(
        subscribeNever,
        () => hasDirectJoin(code),
        () => false
    );
    const [status, setStatus] = useState<InviteStatus>("checking");
    const [summary, setSummary] = useState<PublicRoom | null>(null);

    useEffect(() => {
        if (!signedIn || direct) return;
        let live = true;
        getRoomSummary(code)
            .then((found) => {
                if (!live) return;
                setSummary(found.summary);
                setStatus(found.room ? "accepted" : "confirm");
            })
            .catch((error: unknown) => {
                const gone = error instanceof ApiError && error.status === 404;
                if (live) setStatus(gone ? "unavailable" : "confirm");
            });
        return () => {
            live = false;
        };
    }, [code, signedIn, direct]);

    return {
        status: direct ? "accepted" : status,
        summary,
        accept: () => {
            allowDirectJoin(code);
            setStatus("accepted");
        },
    };
}
