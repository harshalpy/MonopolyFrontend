"use client";

import Image from "next/image";
import { useCatalogue } from "../catalogue-context";
import { deckArt, DECK_ART_WIDTH, DECK_ART_HEIGHT } from "@/lib/deck-art";
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from "@/components/ui/dialog";

const TYPE_LABEL = {
    money: "Money",
    property: "Property",
    wild: "Wild property",
    action: "Action",
    rent: "Rent",
} as const;

export function CardInspect({ cardId, onClose }: { cardId: string | null; onClose: () => void }) {
    const lookup = useCatalogue();
    const card = cardId ? lookup.card(cardId) : undefined;
    const districts = districtsOf(card?.district, card?.districts).map(lookup.districtName);
    return (
        <Dialog open={cardId !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
            <DialogContent className="w-fit max-w-[calc(100vw-2rem)] gap-4 border-white/10 bg-[#0b0b0b]/95 backdrop-blur-xl sm:max-w-md">
                <DialogHeader className="text-left">
                    <DialogTitle className="text-xl">{card?.name ?? "Card"}</DialogTitle>
                    <DialogDescription>
                        {card ? `${TYPE_LABEL[card.type]} · ${card.value}M` : ""}
                        {districts.length > 0 ? ` · ${districts.join(" / ")}` : ""}
                    </DialogDescription>
                </DialogHeader>
                {card ? (
                    <Image
                        src={deckArt(card.art)}
                        alt=""
                        width={DECK_ART_WIDTH}
                        height={DECK_ART_HEIGHT}
                        unoptimized
                        priority
                        className="mx-auto h-auto w-[min(11rem,70vw)] drop-shadow-[0_18px_24px_rgb(0_0_0/60%)]"
                    />
                ) : null}
            </DialogContent>
        </Dialog>
    );
}

function districtsOf(district: string | undefined, districts: string[] | "any" | undefined) {
    if (district) return [district];
    if (districts === "any") return [];
    return districts ?? [];
}
