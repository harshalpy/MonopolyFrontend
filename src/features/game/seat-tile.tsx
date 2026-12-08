"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { botLevelLabel } from "./bot-level";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlayerAvatar } from "@/components/player-avatar";
import { XIcon, CrownIcon, CheckIcon } from "lucide-react";

type SeatTileProps = {
    name: string;
    image: string | null;
    isBot: boolean;
    botLevel: string | null;
    isHost: boolean;
    isYou: boolean;
    canRemove: boolean;
    onRemove: () => void;
    action?: ReactNode;
    selected?: boolean;
    ready?: boolean;
};

export function SeatTile({
    name,
    image,
    isBot,
    botLevel,
    isHost,
    isYou,
    canRemove,
    onRemove,
    action,
    selected = false,
    ready,
}: SeatTileProps) {
    return (
        <li
            className={cn(
                "flex min-h-[4.5rem] min-w-0 items-center gap-3 rounded-xl border px-3.5 py-3",
                selected
                    ? "border-sky-300/60 bg-sky-300/[0.08] ring-1 ring-sky-300/40"
                    : isYou
                      ? "border-gold/40 bg-gold/[0.08] shadow-[0_0_24px_-12px_rgb(232_182_90/50%)]"
                      : "border-white/10 bg-white/[0.03]"
            )}
        >
            <span className="relative shrink-0">
                <PlayerAvatar
                    name={name}
                    image={image}
                    isBot={isBot}
                    size={40}
                    initials={2}
                    className={cn(
                        "size-10 text-sm ring-1",
                        image
                            ? "ring-white/15"
                            : isBot
                              ? "bg-white/6 text-muted-foreground ring-white/10"
                              : "bg-gold/15 text-gold ring-gold/35"
                    )}
                />
                {isHost ? (
                    <CrownIcon
                        className="pointer-events-none absolute -top-1.5 -left-1.5 size-3.5 rotate-[-16deg] text-gold drop-shadow-[0_2px_6px_rgb(0_0_0/70%)]"
                        aria-label="Host"
                    />
                ) : null}
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate font-medium">{name}</p>
                    {ready ? (
                        <Badge
                            className="h-5 shrink-0 gap-1 border-emerald/45 bg-emerald/15 text-emerald"
                            aria-label="Ready"
                        >
                            <CheckIcon className="size-3" aria-hidden="true" />
                            Ready
                        </Badge>
                    ) : null}
                    {isYou ? (
                        <Badge variant="secondary" className="h-5 shrink-0">
                            You
                        </Badge>
                    ) : null}
                </div>
                <p className="truncate text-xs text-muted-foreground capitalize">
                    {seatRole(isHost, isBot, botLevel)}
                </p>
            </div>
            {action}
            {canRemove ? (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="-mr-1.5 size-9 shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label={`Remove ${name}`}
                    onClick={onRemove}
                >
                    <XIcon />
                </Button>
            ) : null}
        </li>
    );
}

function seatRole(isHost: boolean, isBot: boolean, botLevel: string | null): string {
    if (isBot && botLevel) {
        const label = botLevelLabel(botLevel);
        return isHost ? `Host · ${label} bot` : `${label} bot`;
    }
    if (isHost) return "Host";
    return "Player";
}
