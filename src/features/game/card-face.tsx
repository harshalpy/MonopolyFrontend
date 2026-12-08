"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useCatalogue } from "./catalogue-context";
import { deckArt, DECK_ART_WIDTH, DECK_ART_HEIGHT } from "@/lib/deck-art";

export const CARD_FACE_WIDTH = { xs: 40, sm: 56, md: 80, lg: 112, xl: 140 } as const;
export type CardFaceSize = keyof typeof CARD_FACE_WIDTH;
const CARD_FACE_ASPECT = 430 / 280;

type CardFaceProps = {
    cardId: string;
    size?: CardFaceSize;
    className?: string;
    selected?: boolean;
    tilt?: boolean;
    priority?: boolean;
    asDistrict?: string | undefined;
};

const upsideDown = (districts: string[] | "any" | undefined, asDistrict: string | undefined) =>
    Array.isArray(districts) && districts.length === 2 && districts[1] === asDistrict;

export function CardFace({
    cardId,
    size = "md",
    className,
    selected,
    tilt = false,
    priority = false,
    asDistrict,
}: CardFaceProps) {
    const { card } = useCatalogue();
    const info = card(cardId);
    const w = CARD_FACE_WIDTH[size];
    const h = Math.round(w * CARD_FACE_ASPECT);
    return (
        <span
            data-card={cardId}
            data-card-size={size}
            style={{ width: w, height: h }}
            className={cn(
                "relative block shrink-0 transition-transform",
                selected && "-translate-y-2",
                upsideDown(info?.districts, asDistrict) && "rotate-180",
                tilt && "rotate-6",
                className
            )}
        >
            <Image
                src={deckArt(info?.art ?? "money-1")}
                alt={info ? `${info.name}${info.value ? `, ${info.value}M` : ""}` : "Card"}
                width={DECK_ART_WIDTH}
                height={DECK_ART_HEIGHT}
                unoptimized
                priority={priority}
                className="pointer-events-none size-full max-w-none object-contain drop-shadow-[0_6px_10px_rgb(0_0_0/55%)]"
            />
        </span>
    );
}
