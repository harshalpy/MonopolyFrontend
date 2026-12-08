"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { listPublicRooms } from "@/lib/api/rooms";
import { withNext } from "@/features/auth/auth-next";
import { AssetImage } from "@/components/asset-image";
import { usePageVisible } from "@/lib/use-page-visible";
import { PlayerAvatar } from "@/components/player-avatar";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { allowDirectJoin } from "@/features/game/direct-join";
import type { PublicRoom, RoomOptions } from "@/schemas/game";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CreateRoomForm } from "@/features/play/create-room-form";
import {
    BotIcon,
    UsersIcon,
    TimerIcon,
    TrophyIcon,
    GlobeIcon,
    RefreshCwIcon,
    HourglassIcon,
    CircleAlertIcon,
} from "lucide-react";

const REFRESH_MS = 5_000;
const PANEL =
    "rounded-[1.75rem] border border-white/10 bg-[#0b0b0b]/85 shadow-[0_40px_120px_-30px_rgb(0_0_0/90%)]";
const TIME_LABEL = { "10m": "10 min", "15m": "15 min", "untilWin": "Until win" } as const;

type Listing = { rooms: PublicRoom[] | null; failed: boolean };

function usePublicRooms(initialRooms: PublicRoom[] | null) {
    const [tick, setTick] = useState(0);
    const [listing, setListing] = useState<Listing>({
        rooms: initialRooms,
        failed: false,
    });
    const visible = usePageVisible();

    useEffect(() => {
        if (!visible) return;
        let live = true;
        // Skip the first client fetch when SSR already seeded the list.
        if (tick === 0 && initialRooms) {
            const timer = setTimeout(() => setTick(1), REFRESH_MS);
            return () => {
                live = false;
                clearTimeout(timer);
            };
        }
        listPublicRooms()
            .then((rooms) => {
                if (live) setListing({ rooms, failed: false });
            })
            .catch(() => {
                if (live) setListing((s) => ({ ...s, failed: true }));
            });
        const timer = setTimeout(() => setTick((n) => n + 1), REFRESH_MS);
        return () => {
            live = false;
            clearTimeout(timer);
        };
    }, [tick, visible, initialRooms]);

    return { ...listing, refresh: () => setTick((n) => n + 1) };
}

export function OnlineHub({
    options,
    initialRooms = null,
}: {
    options?: RoomOptions | null;
    initialRooms?: PublicRoom[] | null;
}) {
    const [error, setError] = useState<string | null>(null);
    return (
        <main className="relative isolate grid flex-1 content-start gap-6 px-5 py-8 lg:py-10">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(232_182_90/14%),transparent_70%)]"
            />
            <header className="site-container grid gap-1.5">
                <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">
                    <GlobeIcon className="size-3.5" aria-hidden="true" /> Play online
                </p>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    Pull up a chair with players everywhere.
                </h1>
                <p className="text-muted-foreground">
                    Join an open table below, or open a public one and let the world fill it.
                </p>
            </header>
            {error ? (
                <Alert variant="destructive" className="site-container">
                    <CircleAlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}
            <div className="site-container grid items-stretch gap-5 lg:grid-cols-[1.4fr_1fr]">
                <OpenRooms initialRooms={initialRooms ?? null} />
                <CreatePublic options={options} onError={setError} />
            </div>
        </main>
    );
}

function OpenRooms({ initialRooms }: { initialRooms: PublicRoom[] | null }) {
    const { rooms, failed, refresh } = usePublicRooms(initialRooms);
    return (
        <section
            aria-labelledby="rooms-title"
            className={cn(PANEL, "grid content-start gap-4 p-5 sm:p-6")}
        >
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 id="rooms-title" className="text-xl font-semibold">
                        Join a public room
                    </h2>
                    <p className="text-sm text-muted-foreground">{roomsLine(rooms, failed)}</p>
                </div>
                <Button
                    variant="outline"
                    size="icon"
                    className="-my-1.5 size-11 shrink-0 rounded-full border-white/15"
                    aria-label="Refresh the room list"
                    onClick={refresh}
                >
                    <RefreshCwIcon className="size-4" />
                </Button>
            </div>
            {failed && rooms === null ? (
                <p className="text-sm text-destructive">Couldn&apos;t load the rooms. Retrying…</p>
            ) : null}
            {rooms?.length === 0 ? <NoRooms /> : null}
            {rooms && rooms.length > 0 ? (
                <ul className="grid gap-2.5">
                    {rooms.map((room) => (
                        <RoomRow key={room.code} room={room} />
                    ))}
                </ul>
            ) : null}
        </section>
    );
}

function roomsLine(rooms: PublicRoom[] | null, failed: boolean) {
    if (rooms === null)
        return failed ? "The room list is offline right now." : "Looking for open tables…";
    return `${rooms.length} open ${rooms.length === 1 ? "table" : "tables"} · updates live`;
}

function NoRooms() {
    return (
        <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center">
            <AssetImage
                src="/illustrations/modes/quick-match.jpg"
                alt=""
                width={120}
                height={90}
                className="rounded-xl object-cover opacity-80"
            />
            <p className="font-semibold">No open tables right now</p>
            <p className="max-w-sm text-sm text-muted-foreground">
                Open a public room and it shows up here for everyone. Fill empty seats with bots any
                time.
            </p>
        </div>
    );
}

function SeatDots({ seats }: { seats: PublicRoom["seats"] }) {
    return (
        <span className="flex items-center gap-1" aria-hidden="true">
            {Array.from({ length: seats.max }, (_, i) => (
                <span
                    key={i}
                    className={cn(
                        "size-2.5 rounded-full",
                        i < seats.taken - seats.bots && "bg-gold",
                        i >= seats.taken - seats.bots && i < seats.taken && "bg-emerald",
                        i >= seats.taken && "border border-white/25"
                    )}
                />
            ))}
        </span>
    );
}

function RoomRow({ room }: { room: PublicRoom }) {
    const open = room.seats.max - room.seats.taken;
    return (
        <li className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 transition-colors hover:border-gold/40 sm:flex-nowrap">
            <PlayerAvatar
                name={room.host.name}
                image={room.host.image}
                size={40}
                className="size-10 font-bold"
                fallbackClassName="bg-gold/15 text-gold"
            />
            <div className="grid min-w-0 flex-1 gap-1">
                <p className="truncate font-semibold">{room.host.name}&apos;s table</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <SeatDots seats={room.seats} />
                        {room.seats.taken}/{room.seats.max}
                        {room.seats.bots > 0 ? (
                            <span className="flex items-center gap-0.5">
                                · <BotIcon className="size-3" aria-hidden="true" />
                                {room.seats.bots}
                            </span>
                        ) : null}
                    </span>
                    <span className="flex items-center gap-1">
                        <TrophyIcon className="size-3" aria-hidden="true" />
                        {room.setsToWin} sets + {room.cashToWin}M
                    </span>
                    <span className="flex items-center gap-1">
                        <HourglassIcon className="size-3" aria-hidden="true" />
                        {TIME_LABEL[room.timeLimit]}
                    </span>
                    <span className="flex items-center gap-1">
                        <TimerIcon className="size-3" aria-hidden="true" />
                        {room.turnSeconds ? `${room.turnSeconds}s turns` : "No turn timer"}
                    </span>
                    {room.teams ? (
                        <span className="flex items-center gap-1">
                            <UsersIcon className="size-3" aria-hidden="true" /> Teams 2v2
                        </span>
                    ) : null}
                </div>
            </div>
            <Button size="sm" className={cn(PRIMARY_BUTTON, "h-9 w-auto shrink-0 px-4")} asChild>
                <Link
                    href={`/room/${room.code}`}
                    onClick={() => allowDirectJoin(room.code)}
                    aria-label={`Join ${room.host.name}'s table, ${open} ${open === 1 ? "seat" : "seats"} open`}
                >
                    Join · {open} {open === 1 ? "seat" : "seats"}
                </Link>
            </Button>
        </li>
    );
}

function CreatePublic({
    options,
    onError,
}: {
    options: RoomOptions | null | undefined;
    onError: (message: string) => void;
}) {
    return (
        <section
            aria-labelledby="open-title"
            className={cn(PANEL, "flex flex-col overflow-hidden")}
        >
            <div className="relative h-44 shrink-0 sm:h-52 lg:h-44">
                <AssetImage
                    src="/illustrations/modes/friends.jpg"
                    alt=""
                    fill
                    sizes="(min-width: 1800px) 560px, (min-width: 1024px) 40vw, 100vw"
                    className="object-cover object-[50%_22%] lg:object-[50%_35%]"
                    priority
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-[#0b0b0b] via-[#0b0b0b]/40 to-transparent"
                />
                <div className="absolute inset-x-6 bottom-3 grid gap-0.5">
                    <h2 id="open-title" className="text-2xl font-semibold">
                        Create a public room
                    </h2>
                    <p className="text-sm text-white/70">
                        Listed on Play online so anyone can take a seat.
                    </p>
                </div>
            </div>
            <div className="grid gap-4 p-6">
                {options === undefined ? (
                    <CreateFormSkeleton />
                ) : options ? (
                    <CreateOrSignIn options={options} onError={onError} />
                ) : (
                    <p role="status" className="text-sm text-muted-foreground">
                        Opening a room needs the game server, which isn&apos;t answering. Try again
                        in a minute.
                    </p>
                )}
            </div>
        </section>
    );
}

function CreateFormSkeleton() {
    return (
        <div className="grid animate-pulse gap-3" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
                <div
                    key={i}
                    className="h-10 rounded-xl bg-white/6"
                    style={{ width: `${92 - i * 6}%` }}
                />
            ))}
        </div>
    );
}

function CreateOrSignIn({
    options,
    onError,
}: {
    options: RoomOptions;
    onError: (message: string) => void;
}) {
    const { data: session, isPending } = authClient.useSession();
    if (isPending) return <CreateFormSkeleton />;
    if (session) return <CreateRoomForm options={options} onError={onError} visibility="public" />;
    return (
        <div className="grid gap-3">
            <p className="text-sm text-muted-foreground">
                Create a free account to open a room or join one.
            </p>
            <Button size="lg" className={PRIMARY_BUTTON} asChild>
                <Link href={withNext("/signup", "/online")}>Sign up</Link>
            </Button>
            <Button size="lg" variant="outline" className="rounded-xl" asChild>
                <Link href={withNext("/login", "/online")}>Log in</Link>
            </Button>
        </div>
    );
}
