"use client";

import { cn } from "@/lib/utils";
import type { MovePicker } from "./table-moves";
import { useCatalogue } from "../catalogue-context";
import { CardFace, type CardFaceSize } from "../card-face";
import { MOVABLE_CARD, MovableBadge } from "./movable-card";

const OVERLAP_ML: Record<CardFaceSize, string> = {
    xs: "-ml-7",
    sm: "-ml-9",
    md: "-ml-11",
    lg: "-ml-14",
    xl: "-ml-18",
};

export type SetFanFace = {
    key: string;
    cardId: string;
    asDistrict?: string;
    tilt?: boolean;
    className?: string;
};

export function SetCardFan({
    faces,
    size = "sm",
    overlap = true,
    className,
    picker,
}: {
    faces: readonly SetFanFace[];
    size?: CardFaceSize;
    overlap?: boolean;
    className?: string;
    picker?: MovePicker | undefined;
}) {
    const { card } = useCatalogue();
    const fan = overlap && faces.length >= 2;
    return (
        <div className={cn("flex items-end", !fan && "flex-wrap gap-2", className)}>
            {faces.map((face, i) => {
                const spacing = cn(fan && i > 0 && OVERLAP_ML[size]);
                const cardFace = (
                    <CardFace
                        key={face.key}
                        cardId={face.cardId}
                        asDistrict={face.asDistrict}
                        size={size}
                        tilt={face.tilt}
                        className={cn(!picker?.movable.has(face.cardId) && spacing, face.className)}
                    />
                );
                if (!picker?.movable.has(face.cardId)) return cardFace;
                return (
                    <button
                        key={face.key}
                        type="button"
                        aria-label={`Move ${card(face.cardId)?.name ?? "card"}`}
                        className={cn(MOVABLE_CARD, "relative z-10", spacing)}
                        onClick={() => picker.pick(face.cardId)}
                    >
                        {cardFace}
                        <MovableBadge action="move" />
                    </button>
                );
            })}
        </div>
    );
}
