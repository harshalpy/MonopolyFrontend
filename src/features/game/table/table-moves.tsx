"use client";

import { CardFace } from "../card-face";
import { OptionTile } from "./option-tile";
import { useCatalogue } from "../catalogue-context";
import type { Intent, PropertySet } from "../game-types";
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from "@/components/ui/dialog";

export type TableMove = Extract<
    Intent,
    { kind: "place" | "moveWild" | "moveUpgrade" | "bankUpgrade" }
>;

const TABLE_KINDS: ReadonlySet<Intent["kind"]> = new Set([
    "place",
    "moveWild",
    "moveUpgrade",
    "bankUpgrade",
]);

const isTableMove = (intent: Intent): intent is TableMove => TABLE_KINDS.has(intent.kind);

export function tableMovesOf(legal: readonly Intent[]) {
    const byCard = new Map<string, TableMove[]>();
    for (const intent of legal) {
        if (!isTableMove(intent)) continue;
        byCard.set(intent.cardId, [...(byCard.get(intent.cardId) ?? []), intent]);
    }
    return byCard;
}

export interface MovePicker {
    movable: ReadonlySet<string>;
    pick: (cardId: string) => void;
}

const LEAD = {
    place: "Put it to work from your bank. This uses 1 of your plays.",
    move: "Moving this uses 1 of your plays.",
} as const;

type TableMoveDialogProps = {
    cardId: string | null;
    moves: readonly TableMove[];
    sets: readonly PropertySet[];
    onChoose: (intent: Intent) => void;
    onClose: () => void;
};

export function TableMoveDialog({ cardId, moves, sets, onChoose, onClose }: TableMoveDialogProps) {
    const lookup = useCatalogue();
    const card = cardId ? lookup.card(cardId) : undefined;
    const names = {
        card: lookup.card,
        districtName: lookup.districtName,
        districtColor: lookup.districtColor,
        setSize: lookup.setSize,
        fullRent: lookup.fullRent,
        ownedIn: (district: string) =>
            sets.find((set) => set.district === district)?.cards.length ?? 0,
        seatName: (seat: number) => `Seat ${seat + 1}`,
        setName: (setId: string) => {
            const set = sets.find((s) => s.id === setId);
            return set ? lookup.districtName(set.district) : "a full set";
        },
    };
    const placing = moves.some((m) => m.kind === "place");
    return (
        <Dialog open={cardId !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
            <DialogContent className="max-h-[90svh] max-w-xl gap-6 overflow-y-auto border-white/10 bg-[#0b0b0b]/95 backdrop-blur-xl sm:max-w-xl">
                <div className="flex gap-5">
                    {cardId ? (
                        <CardFace cardId={cardId} size="lg" className="rotate-[-4deg]" />
                    ) : null}
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-xl">{card?.name ?? "Move a card"}</DialogTitle>
                        <DialogDescription>{placing ? LEAD.place : LEAD.move}</DialogDescription>
                    </DialogHeader>
                </div>
                <div className="-m-2 grid max-h-84 gap-2.5 overflow-y-auto p-2">
                    {moves.map((intent) => (
                        <OptionTile
                            key={JSON.stringify(intent)}
                            intent={intent}
                            names={names}
                            onChoose={onChoose}
                        />
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
