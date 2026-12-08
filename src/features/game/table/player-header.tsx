"use client";

import { EmoteBubble } from "./emotes";
import type { ReactNode } from "react";
import type { SeatInfo } from "../game-types";
import { Badge } from "@/components/ui/badge";
import { PlayerAvatar } from "@/components/player-avatar";
import { BotIcon, MoonIcon, WifiOffIcon, HandshakeIcon, ChevronRightIcon } from "lucide-react";

export type Teammate = "partner" | { name: string } | undefined;

type PlayerHeaderProps = {
    name: string;
    seat: SeatInfo | undefined;
    onOpen: () => void;
    trailing?: ReactNode;
    teammate?: Teammate;
};

const NAME_CAP = 20;

function capName(name: string) {
    const chars = Array.from(name);
    return chars.length > NAME_CAP ? `${chars.slice(0, NAME_CAP).join("").trimEnd()}…` : name;
}

export function PlayerHeader({ name, seat, onOpen, trailing, teammate }: PlayerHeaderProps) {
    const shown = capName(name);
    return (
        <header className="relative z-10 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 overflow-visible">
            <button
                type="button"
                onClick={onOpen}
                aria-label={name === "You" ? "See your cards" : `See ${name}'s cards`}
                className="group flex min-w-0 items-center gap-2 rounded-md outline-none transition-colors hover:text-gold focus-visible:ring-2 focus-visible:ring-gold/60"
            >
                <SeatAvatar name={name} seat={seat?.seat ?? 0} image={seat?.image ?? null} />
                <span className="flex min-w-0 items-center gap-0.5 text-base font-semibold">
                    <span className="truncate" title={shown === name ? undefined : name}>
                        {shown}
                    </span>
                    <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
                </span>
            </button>
            <SeatBadges seat={seat} />
            <TeammateBadge teammate={teammate} />
            {trailing ? <div className="ml-auto flex justify-end">{trailing}</div> : null}
        </header>
    );
}

function TeammateBadge({ teammate }: { teammate: Teammate }) {
    if (teammate === "partner")
        return (
            <Badge className="shrink-0 gap-1 border-emerald/50 bg-emerald/15 text-emerald">
                <HandshakeIcon className="size-3" aria-hidden="true" /> Teammate
            </Badge>
        );
    if (!teammate) return null;
    return (
        <Badge
            variant="outline"
            className="shrink-0 gap-1 border-emerald/40 text-emerald"
            title={`Your teammate is ${teammate.name}`}
        >
            <HandshakeIcon className="size-3" aria-hidden="true" /> With {teammate.name}
        </Badge>
    );
}

const SEAT_COLORS = ["#e8b65a", "#7cc7f2", "#c07ce0", "#3fbf7a", "#ef5350", "#f39a3c"];
const AVATAR_SHADOW = "shadow-[0_0_0_2px_rgb(0_0_0/45%),0_0_12px_rgb(0_0_0/50%)]";

function SeatAvatar({ name, seat, image }: { name: string; seat: number; image: string | null }) {
    return (
        <span className="relative shrink-0">
            <PlayerAvatar
                name={name}
                image={image}
                size={32}
                className={`size-8 text-sm font-bold text-black/75 ${AVATAR_SHADOW}`}
                fallbackStyle={{ backgroundColor: SEAT_COLORS[seat % SEAT_COLORS.length] }}
            />
            <EmoteBubble seat={seat} name={name} />
        </span>
    );
}

function SeatBadges({ seat }: { seat: SeatInfo | undefined }) {
    if (!seat) return null;
    return (
        <>
            {seat.isBot ? (
                <BotIcon className="size-4 text-muted-foreground" aria-label="Bot" />
            ) : null}
            {seat.away ? (
                <Badge variant="outline" className="gap-1 border-gold/40 text-gold">
                    <MoonIcon className="size-3" /> Away
                </Badge>
            ) : null}
            {!seat.isBot && !seat.connected ? (
                <WifiOffIcon className="size-4 text-coral" aria-label="Disconnected" />
            ) : null}
        </>
    );
}
