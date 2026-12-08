"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { UsersIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PublicRoom } from "@/schemas/game";
import { AssetImage } from "@/components/asset-image";
import { PlayerAvatar } from "@/components/player-avatar";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";

type JoinRoomGateProps = {
    code: string;
    playerName: string;
    summary: PublicRoom | null;
    onJoin: () => void;
};

export function JoinRoomGate({ code, playerName, summary, onJoin }: JoinRoomGateProps) {
    return (
        <div className="relative mx-auto w-full max-w-md text-left">
            <section
                aria-labelledby="join-room-title"
                className={cn(
                    "relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0b0b0b]/90",
                    "shadow-[0_40px_120px_-30px_rgb(0_0_0/90%),0_0_0_1px_rgb(232_182_90/8%)] backdrop-blur-xl"
                )}
            >
                <div
                    aria-hidden="true"
                    className="absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-gold/50 to-transparent"
                />
                <div className="relative h-36">
                    <AssetImage
                        src="/illustrations/modes/friends.jpg"
                        alt=""
                        fill
                        priority
                        sizes="420px"
                        className="object-cover object-[50%_30%]"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-t from-[#0b0b0b] via-[#0b0b0b]/50 to-transparent"
                    />
                    <div className="absolute inset-x-6 bottom-4">
                        <p className="text-[0.7rem] font-semibold tracking-[0.28em] text-gold uppercase">
                            Room {code}
                        </p>
                        <h1 id="join-room-title" className="text-2xl font-semibold tracking-tight">
                            Join this room?
                        </h1>
                    </div>
                </div>
                <div className="grid gap-5 p-6 sm:p-7">
                    {summary ? <HostLine summary={summary} /> : null}
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        You&apos;re signed in as{" "}
                        <span className="font-medium text-foreground">{playerName}</span>. Join to
                        take a seat in the lobby, or cancel if you didn&apos;t mean to open this
                        invite.
                    </p>
                    <div className="grid gap-2.5">
                        <Button
                            type="button"
                            size="lg"
                            className={cn(PRIMARY_BUTTON, "h-12")}
                            onClick={onJoin}
                        >
                            Join room {code}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            className="h-11 rounded-xl border-white/15"
                            asChild
                        >
                            <Link href="/play">Cancel</Link>
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}

function HostLine({ summary }: { summary: PublicRoom }) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <PlayerAvatar
                name={summary.host.name}
                image={summary.host.image}
                size={40}
                className="size-10"
                fallbackClassName="bg-gold/15 text-gold"
            />
            <div className="grid min-w-0 flex-1">
                <p className="truncate text-sm font-medium">Hosted by {summary.host.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <UsersIcon className="size-3" aria-hidden="true" />
                    {summary.seats.taken} of {summary.seats.max} seats taken
                    {summary.teams ? " · Teams 2v2" : ""}
                </p>
            </div>
        </div>
    );
}
