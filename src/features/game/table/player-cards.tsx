"use client";

import { cn } from "@/lib/utils";
import { SetCardFan } from "./set-card-fan";
import { ColumnMarks } from "./column-marks";
import type { MovePicker } from "./table-moves";
import type { PropertySet } from "../game-types";
import { useCatalogue } from "../catalogue-context";
import { bankTotal, isComplete } from "./table-utils";
import {
    BankStack,
    EmptyCardSlot,
    TABLE_BANK_COL_PX,
    TABLE_CARD_SIZE,
    TABLE_OPEN_PX,
    TABLE_PROPS_COL_PX,
} from "./player-stats";

export const COL_LABEL =
    "text-[0.6rem] font-medium tracking-[0.12em] text-muted-foreground uppercase";

type OpenCardsProps = {
    sets: PropertySet[];
    bank: string[];
    goal: number;
    picker?: MovePicker | undefined;
};

export function OpenCards({ sets, bank, goal, picker }: OpenCardsProps) {
    return (
        <div
            className="flex min-w-0 items-stretch gap-2.5 overflow-visible pb-0.5"
            style={{ width: TABLE_OPEN_PX, maxWidth: "100%" }}
        >
            <SetRow sets={sets} picker={picker} />
            <div className="flex shrink-0 items-stretch gap-2.5">
                <span
                    aria-hidden="true"
                    className="my-0.5 w-px shrink-0 self-stretch bg-white/12"
                />
                <div
                    className="min-w-0 shrink-0 overflow-x-clip"
                    style={{ width: TABLE_BANK_COL_PX }}
                >
                    <BankColumn cardIds={bank} goal={goal} picker={picker} />
                </div>
            </div>
        </div>
    );
}

function SetRow({ sets, picker }: { sets: PropertySet[]; picker?: MovePicker | undefined }) {
    if (sets.length === 0)
        return (
            <div
                className="grid min-w-0 flex-1 justify-items-start gap-1"
                data-props-column
                style={{ width: TABLE_PROPS_COL_PX, maxWidth: TABLE_PROPS_COL_PX }}
            >
                <span className={COL_LABEL}>Properties</span>
                <EmptyCardSlot label="None yet" />
            </div>
        );
    return (
        <div
            data-props-column
            className="flex min-w-0 flex-1 items-end overflow-x-auto overscroll-x-contain px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ width: TABLE_PROPS_COL_PX, maxWidth: TABLE_PROPS_COL_PX }}
        >
            <div className="flex w-max items-end justify-start gap-2">
                {sets.map((set) => (
                    <SetStack key={set.id} set={set} picker={picker} />
                ))}
            </div>
        </div>
    );
}

function BankColumn({
    cardIds,
    goal,
    picker,
}: {
    cardIds: string[];
    goal: number;
    picker?: MovePicker | undefined;
}) {
    const lookup = useCatalogue();
    const total = bankTotal(lookup, cardIds);
    const reached = total >= goal;
    return (
        <div
            className="grid w-full min-w-0 content-end justify-items-end gap-1 overflow-x-clip"
            data-bank-column
        >
            <span className="flex max-w-full items-baseline justify-end gap-1 overflow-visible whitespace-nowrap">
                <span className={COL_LABEL}>Bank</span>
                <span
                    className={cn(
                        "text-sm leading-none font-semibold tabular-nums",
                        reached ? "text-success" : "text-gold"
                    )}
                >
                    {total}M
                </span>
                <span className="text-[0.65rem] text-muted-foreground tabular-nums">/{goal}M</span>
            </span>
            <BankStack cardIds={cardIds} picker={picker} />
        </div>
    );
}

function SetStack({ set, picker }: { set: PropertySet; picker?: MovePicker | undefined }) {
    const lookup = useCatalogue();
    const upgrades = [set.storefront, set.skyscraper].filter((id): id is string => id !== null);
    const complete = isComplete(lookup, set);
    const size = lookup.setSize(set.district);
    const faces = [
        ...set.cards.map((c) => ({
            key: c.cardId,
            cardId: c.cardId,
            asDistrict: c.asDistrict,
        })),
        ...upgrades.map((id) => ({ key: id, cardId: id, tilt: true as const })),
    ];
    return (
        <div
            className="grid shrink-0 justify-items-center gap-1"
            data-set-stack
            data-complete={complete}
        >
            <span
                className={cn(
                    "max-w-[5.5rem] truncate text-center text-[0.65rem]",
                    complete ? "font-semibold text-success" : "text-muted-foreground"
                )}
            >
                {lookup.districtName(set.district)} {set.cards.length}/{size}
            </span>
            <SetCardFan faces={faces} size={TABLE_CARD_SIZE} picker={picker} />
            <ColumnMarks
                color={lookup.districtColor(set.district)}
                have={set.cards.length}
                size={size}
                complete={complete}
            />
        </div>
    );
}
