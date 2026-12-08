"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { completeCount } from "./table-utils";
import type { MovePicker } from "./table-moves";
import { useCatalogue } from "../catalogue-context";
import type { SeatView, PublicPlayer } from "../game-types";
import { MOVABLE_CARD, MovableBadge } from "./movable-card";
import { ZapIcon, LayersIcon, Building2Icon } from "lucide-react";
import { CardFace, CARD_FACE_WIDTH, type CardFaceSize } from "../card-face";

type PlayerStatsProps = {
    player: PublicPlayer;
    goals: SeatView["goals"];
    playsLeft: number | null;
    compact?: boolean;
};

export function PlayerStats({ player, goals, playsLeft }: PlayerStatsProps) {
    const lookup = useCatalogue();
    const sets = completeCount(lookup, player.sets);
    return (
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {playsLeft === null ? null : (
                <Chip
                    icon={<ZapIcon />}
                    value={String(playsLeft)}
                    tone="gold"
                    title={`${playsLeft} plays left`}
                />
            )}
            <Chip
                icon={<Building2Icon />}
                value={`${sets}/${goals.setsToWin}`}
                done={sets >= goals.setsToWin}
                title={`${sets} of ${goals.setsToWin} sets`}
            />
            <Chip
                icon={<LayersIcon />}
                value={String(player.handCount)}
                title={`${player.handCount} in hand`}
            />
        </div>
    );
}

function Chip({
    icon,
    value,
    tone,
    done,
    title,
}: {
    icon: ReactNode;
    value: string;
    tone?: "gold";
    done?: boolean;
    title?: string;
}) {
    return (
        <span
            title={title}
            aria-label={title}
            className={cn(
                "flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold whitespace-nowrap tabular-nums [&_svg]:size-3.5",
                tone === "gold"
                    ? "border-gold/50 bg-gold/10 text-gold"
                    : "border-white/10 bg-white/[0.04]",
                done && "border-success/40 text-success"
            )}
        >
            {icon}
            {value}
        </span>
    );
}

export const TABLE_CARD_SIZE: CardFaceSize = "xs";
// Bank faces are one step larger so the empty bank slot and cash stack read clearly.
const TABLE_BANK_CARD_SIZE: CardFaceSize = "sm";
const TABLE_CARD_PX = {
    w: CARD_FACE_WIDTH[TABLE_CARD_SIZE],
    h: Math.round((CARD_FACE_WIDTH[TABLE_CARD_SIZE] * 430) / 280),
} as const;
const TABLE_BANK_CARD_PX = {
    w: CARD_FACE_WIDTH[TABLE_BANK_CARD_SIZE],
    h: Math.round((CARD_FACE_WIDTH[TABLE_BANK_CARD_SIZE] * 430) / 280),
} as const;
/** Two bank card faces + gap, wide enough that "Bank 99M /99M" isn't clipped. */
export const TABLE_BANK_COL_PX = Math.max(TABLE_BANK_CARD_PX.w * 2 + 8, 136);
/** Fits about four property stacks (label width + gaps); extras scroll sideways. */
export const TABLE_PROPS_COL_PX = Math.max(TABLE_CARD_PX.w, 88) * 4 + 8 * 3;
/** Props + divider gap + bank - caps the open-cards row so the seat box doesn't stretch. */
export const TABLE_OPEN_PX = TABLE_PROPS_COL_PX + 10 + 1 + TABLE_BANK_COL_PX;

const SCROLL =
    "overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export function EmptyCardSlot({
    label,
    size = TABLE_CARD_SIZE,
}: {
    label: string;
    size?: CardFaceSize;
}) {
    const w = CARD_FACE_WIDTH[size];
    const h = Math.round((w * 430) / 280);
    return (
        <div
            data-empty-slot
            style={{ width: w, height: h }}
            className="grid place-items-center rounded-md border border-dashed border-white/15 bg-white/[0.03] px-1 text-center text-[0.65rem] leading-tight text-muted-foreground"
        >
            {label}
        </div>
    );
}

export function BankStack({
    cardIds,
    picker,
}: {
    cardIds: readonly string[];
    picker?: MovePicker | undefined;
}) {
    const { card } = useCatalogue();
    if (cardIds.length === 0)
        return (
            <div
                data-empty-slot
                data-bank-empty
                style={{ width: TABLE_BANK_CARD_PX.w, height: TABLE_BANK_CARD_PX.h }}
                className="grid place-items-center rounded-lg border border-dashed border-gold/30 bg-gold/[0.04] px-1.5 text-center text-[0.7rem] leading-tight font-medium text-gold/80"
            >
                Bank
            </div>
        );
    return (
        <div
            className={cn("w-full min-w-0 max-w-full px-0.5 pt-1.5 pb-1", SCROLL)}
            aria-label={`${cardIds.length} banked cards`}
        >
            <div className="flex w-max items-end gap-2">
                {cardIds.map((id) =>
                    picker?.movable.has(id) ? (
                        <button
                            key={id}
                            type="button"
                            aria-label={`Place ${card(id)?.name ?? "card"} from your bank`}
                            className={MOVABLE_CARD}
                            style={{ width: TABLE_BANK_CARD_PX.w }}
                            onClick={() => picker.pick(id)}
                        >
                            <CardFace cardId={id} size={TABLE_BANK_CARD_SIZE} />
                            <MovableBadge action="place" compact />
                        </button>
                    ) : (
                        <CardFace key={id} cardId={id} size={TABLE_BANK_CARD_SIZE} />
                    )
                )}
            </div>
        </div>
    );
}
