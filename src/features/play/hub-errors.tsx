"use client";

import { CircleAlertIcon } from "lucide-react";
import type { RoomOptions } from "@/schemas/game";
import { CreateRoomForm } from "./create-room-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useState, useContext, createContext, useSyncExternalStore, type ReactNode } from "react";

const EXPIRED_LINK = "That verification link has expired or was already used. Send a new one.";

const NOTICES: Record<string, string> = {
    ROOM_KICKED: "The host removed you from that room. Create your own or join another one.",
    INVALID_TOKEN: EXPIRED_LINK,
    TOKEN_EXPIRED: EXPIRED_LINK,
    USER_NOT_FOUND: "That verification link doesn't match an account. Log in and send a new one.",
};

type HubErrors = { error: string | null; report: (message: string) => void };

const HubErrorContext = createContext<HubErrors>({ error: null, report: () => undefined });

const subscribeNever = () => () => undefined;

// Kick and auth redirects land on /play?notice=. Read the query here so the page stays static.
function readQueryNotice(): string | null {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("notice") ?? params.get("error");
    return code ? (NOTICES[code] ?? null) : null;
}

export function HubErrorProvider({
    notice,
    children,
}: {
    notice: string | null;
    children: ReactNode;
}) {
    const fromQuery = useSyncExternalStore(subscribeNever, readQueryNotice, () => null);
    const [reported, setReported] = useState<string | null>(
        notice ? (NOTICES[notice] ?? null) : null
    );
    const error = reported ?? (notice ? null : fromQuery);
    return (
        <HubErrorContext.Provider value={{ error, report: setReported }}>
            {children}
        </HubErrorContext.Provider>
    );
}

export const useHubError = () => useContext(HubErrorContext).report;

export function HubErrorAlert({ className }: { className?: string }) {
    const { error } = useContext(HubErrorContext);
    if (!error) return null;
    return (
        <Alert variant="destructive" className={className}>
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    );
}

export function HubCreateForm({ options }: { options: RoomOptions }) {
    return <CreateRoomForm options={options} onError={useHubError()} />;
}
