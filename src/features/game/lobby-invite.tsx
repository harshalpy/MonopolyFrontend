"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Room } from "@/schemas/game";
import { LOBBY_PANEL } from "./lobby-panel";
import { LobbySettings } from "./lobby-settings";
import { AssetImage } from "@/components/asset-image";
import { InviteQr, CopyInviteLink } from "./invite-qr";
import { CARD_ART } from "@/features/landing/card-art";

type InviteCardProps = {
    room: Room;
};

export function InviteCard({ room }: InviteCardProps) {
    return (
        <section className={cn(LOBBY_PANEL, "flex flex-col")}>
            <div
                aria-hidden="true"
                className="absolute inset-x-10 top-0 z-10 h-px bg-linear-to-r from-transparent via-gold/50 to-transparent"
            />
            <div className="relative h-44 shrink-0 sm:h-52">
                <AssetImage
                    src="/illustrations/modes/friends.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 1024px) 560px, 100vw"
                    className="object-cover object-[50%_30%]"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-[#0b0b0b] via-[#0b0b0b]/55 to-transparent"
                />
                <div className="absolute inset-x-6 bottom-4 flex items-end justify-between gap-3">
                    <div>
                        <p className="text-[0.7rem] font-semibold tracking-[0.28em] text-gold uppercase">
                            Private table
                        </p>
                        <p className="text-lg font-semibold tracking-tight">Invite your empire</p>
                    </div>
                    <FanPreview />
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
                <div className="grid justify-items-center gap-3 text-center">
                    <p className="text-[0.7rem] font-semibold tracking-[0.28em] text-muted-foreground uppercase">
                        Room code
                    </p>
                    <p className="font-mono text-5xl font-semibold tracking-[0.22em] sm:text-6xl">
                        {room.code}
                    </p>
                    <CopyInviteLink code={room.code} className="mt-1" />
                    <InviteQr code={room.code} />
                </div>

                <LobbySettings settings={room.settings} />
            </div>
        </section>
    );
}

function FanPreview() {
    const cards = [CARD_ART.hostileTakeover, CARD_ART.twinWild, CARD_ART.mynt5];
    const tilt = [
        "-rotate-10 translate-y-1",
        "rotate-1 -translate-y-0.5",
        "rotate-12 translate-y-2",
    ];
    return (
        <div aria-hidden="true" className="relative h-16 w-24 shrink-0">
            {cards.map((card, i) => (
                <Image
                    key={card.src}
                    src={card.src}
                    alt=""
                    width={card.width}
                    height={card.height}
                    unoptimized
                    className={cn(
                        "absolute bottom-0 right-0 h-[3.875rem] w-auto rounded-md shadow-lg ring-1 ring-black/40",
                        tilt[i]
                    )}
                    style={{ zIndex: i + 1, right: `${(2 - i) * 14}px` }}
                />
            ))}
        </div>
    );
}
