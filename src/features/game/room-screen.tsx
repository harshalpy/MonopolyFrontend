"use client";

import { Lobby } from "./lobby";
import { Results } from "./results";
import { InviteGate } from "./invite-gate";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { JoinRoomGate } from "./join-room-gate";
import { useQuickStart } from "./use-quick-start";
import { useRoomInvite } from "./use-room-invite";
import type { RoomOptions } from "@/schemas/game";
import { TableScreen } from "./table/table-screen";
import { BackgroundMusic } from "./background-music";
import { RoomUnavailable } from "./room-unavailable";
import { withNext } from "@/features/auth/auth-next";
import type { SocialProvider } from "@/schemas/auth";
import { FLOATING_NOTICE } from "@/lib/floating-notice";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CoinTableHeader, RoomHeader } from "./table/table-header";
import { XIcon, Loader2Icon, CircleAlertIcon } from "lucide-react";
import { RoomConnection, type RoomSnapshot } from "./room-connection";
import { useState, useEffect, useSyncExternalStore, type ReactNode } from "react";

type RoomScreenProps = {
    code: string;
    options: RoomOptions;
    providers: readonly SocialProvider[];
};

export function RoomScreen({ code, options, providers }: RoomScreenProps) {
    const { data: session, isPending } = authClient.useSession();
    const [connection] = useState(() => new RoomConnection(code));
    const snapshot = useSyncExternalStore(
        connection.subscribe,
        connection.getSnapshot,
        connection.getSnapshot
    );
    const youId = session?.user.id ?? null;
    const invite = useRoomInvite(code, youId !== null);
    const accepted = invite.status === "accepted";
    useQuickStart(connection, snapshot.room, youId);
    useLeaveOnBlock(snapshot.blocked, code);

    useEffect(() => {
        if (youId) connection.setYouId(youId);
    }, [connection, youId]);

    useEffect(() => {
        if (!youId || !accepted) return;
        void connection.connect();
        return () => connection.leave();
    }, [connection, youId, accepted]);

    if (!isPending && !session) return <InviteGate code={code} providers={providers} />;
    if (invite.status === "unavailable" || snapshot.blocked === "ROOM_UNAVAILABLE") {
        return (
            <Centered>
                <RoomUnavailable code={code} message={snapshot.error} />
            </Centered>
        );
    }
    if (session && invite.status === "confirm") {
        return (
            <Centered>
                <JoinRoomGate
                    code={code}
                    playerName={session.user.name}
                    summary={invite.summary}
                    onJoin={invite.accept}
                />
            </Centered>
        );
    }

    const banner = snapshot.error ? (
        <ErrorBanner message={snapshot.error} onDismiss={() => connection.clearError()} />
    ) : snapshot.status === "reconnecting" ? (
        <ReconnectingBanner />
    ) : null;
    return (
        <>
            <RoomView
                snapshot={snapshot}
                code={code}
                youId={youId}
                options={options}
                connection={connection}
            />
            {banner}
        </>
    );
}

type RoomViewProps = {
    snapshot: RoomSnapshot;
    code: string;
    youId: string | null;
    options: RoomOptions;
    connection: RoomConnection;
};

function RoomView({ snapshot, code, youId, options, connection }: RoomViewProps) {
    const { room, game, log } = snapshot;
    if (game?.view.result) {
        return (
            <Results
                result={game.view.result}
                players={game.view.players}
                goals={game.view.goals}
                seats={mergeSeatPhotos(game.seats, room?.seats)}
                youSeat={game.view.you.seat}
                isHost={room?.hostId === youId}
                onPlayAgain={() => connection.send({ type: "room.start" })}
                coinTable={room?.coinTable}
            />
        );
    }
    if (game && room?.status === "playing" && room.matchId === game.matchId) {
        return (
            <BackgroundMusic>
                <TableScreen
                    code={code}
                    game={game}
                    log={log}
                    onIntent={(intent) => connection.send({ type: "intent", intent })}
                    onBack={() => connection.send({ type: "back" })}
                    header={tableHeader({ room, code, game })}
                    connection={connection}
                    youId={youId}
                    emotes={{
                        options: options.emotes.options,
                        cooldownMs: options.emotes.cooldownMs,
                        bySeat: snapshot.emotes,
                        send: (emote) => connection.send({ type: "game.emote", emote }),
                    }}
                />
            </BackgroundMusic>
        );
    }
    if (room && youId) {
        return (
            <Centered>
                <Lobby room={room} youId={youId} options={options} connection={connection} />
            </Centered>
        );
    }
    return (
        <Centered>
            <Loader2Icon
                className="mx-auto size-8 animate-spin text-gold"
                aria-label="Connecting"
            />
        </Centered>
    );
}

function useLeaveOnBlock(blocked: RoomSnapshot["blocked"], code: string) {
    const router = useRouter();
    useEffect(() => {
        if (blocked === "ROOM_KICKED") router.replace(`/play?notice=ROOM_KICKED&at=${Date.now()}`);
        if (blocked === "SIGNED_OUT") router.replace(withNext("/login", `/room/${code}`));
    }, [router, blocked, code]);
}

function tableHeader({
    room,
    code,
    game,
}: {
    room: RoomSnapshot["room"];
    code: string;
    game: NonNullable<RoomSnapshot["game"]>;
}) {
    if (room?.coinTable)
        return <CoinTableHeader code={code} game={game} pot={room.coinTable.pot} />;
    return <RoomHeader code={code} game={game} />;
}

function mergeSeatPhotos(
    gameSeats: NonNullable<RoomSnapshot["game"]>["seats"],
    roomSeats: NonNullable<RoomSnapshot["room"]>["seats"] | undefined
) {
    if (!roomSeats?.length) return gameSeats;
    return gameSeats.map((seat) => {
        if (seat.image) return seat;
        const fromRoom = roomSeats.find((s) => s.seat === seat.seat);
        return fromRoom?.image ? { ...seat, image: fromRoom.image } : seat;
    });
}

function ReconnectingBanner() {
    return (
        <div
            role="status"
            className="fixed top-20 right-4 z-50 flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-black/85 px-4 py-2 text-sm font-medium text-gold shadow-[0_10px_30px_rgb(0_0_0/50%)] backdrop-blur"
        >
            <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            Connection lost. Reconnecting…
        </div>
    );
}

function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
    return (
        <Alert variant="destructive" className={FLOATING_NOTICE}>
            <CircleAlertIcon />
            <AlertDescription>{message}</AlertDescription>
            <button
                type="button"
                aria-label="Dismiss"
                className="absolute top-3 right-3"
                onClick={onDismiss}
            >
                <XIcon className="size-4" />
            </button>
        </Alert>
    );
}

function Centered({ children }: { children: ReactNode }) {
    return (
        <main className="relative isolate grid flex-1 place-items-center px-4 py-6 sm:px-6 tall:py-8">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(232_182_90/14%),transparent_70%),radial-gradient(ellipse_40%_35%_at_90%_80%,rgb(79_174_138/8%),transparent_70%)]"
            />
            <div aria-hidden="true" className="felt-texture absolute inset-0 -z-10 opacity-20" />
            <div className="site-container grid gap-4">{children}</div>
        </main>
    );
}
