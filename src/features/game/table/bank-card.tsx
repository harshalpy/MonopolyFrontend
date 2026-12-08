"use client";

import { CardFace } from "../card-face";
import { useCatalogue } from "../catalogue-context";

type BankCardProps = {
    cardId: string;
    size?: "xs" | "sm" | "md" | "lg";
};

export function BankCard({ cardId, size = "md" }: BankCardProps) {
    const { card } = useCatalogue();
    const info = card(cardId);
    const label = info && info.type !== "money" ? info.name : null;
    return (
        <div className="grid justify-items-center gap-1">
            <CardFace cardId={cardId} size={size} />
            {label ? (
                <span className="max-w-[5.5rem] text-center text-[0.65rem] leading-tight font-medium text-muted-foreground">
                    {label}
                </span>
            ) : null}
        </div>
    );
}
