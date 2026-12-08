"use client";

import { cn } from "@/lib/utils";
import { COL_LABEL } from "./player-cards";
import type { PropertySet } from "../game-types";
import { useCatalogue } from "../catalogue-context";
import { bankTotal, isComplete, completeCount } from "./table-utils";

type CardSummaryProps = {
    sets: PropertySet[];
    bank: string[];
    goal: number;
    onOpen: () => void;
};

export function CardSummary({ sets, bank, goal, onOpen }: CardSummaryProps) {
    return (
        <div className="flex min-w-0 items-stretch gap-3">
            <PropsSummary sets={sets} onOpen={onOpen} />
            <div className="ml-auto flex shrink-0 items-stretch gap-3">
                <span aria-hidden="true" className="my-0.5 w-px self-stretch bg-white/12" />
                <BankSummary cardIds={bank} goal={goal} onOpen={onOpen} />
            </div>
        </div>
    );
}

function PropsSummary({ sets, onOpen }: { sets: PropertySet[]; onOpen: () => void }) {
    const lookup = useCatalogue();
    const complete = completeCount(lookup, sets);
    const partial = sets.filter((set) => !isComplete(lookup, set)).length;
    const line = propsLine(complete, partial);
    return (
        <button
            type="button"
            onClick={onOpen}
            data-props-column
            className="grid min-w-0 justify-items-start gap-1 rounded-md text-left outline-none transition-colors hover:text-gold focus-visible:ring-2 focus-visible:ring-gold/60"
        >
            <span className={COL_LABEL}>Properties</span>
            <span
                className={cn(
                    "text-sm leading-snug font-medium",
                    complete + partial === 0 ? "text-muted-foreground" : "text-foreground"
                )}
            >
                {line}
            </span>
        </button>
    );
}

function propsLine(complete: number, partial: number) {
    if (complete === 0 && partial === 0) return "None yet";
    const parts: string[] = [];
    if (complete > 0) parts.push(`${complete} complete`);
    if (partial > 0) parts.push(`${partial} partial`);
    return parts.join(" · ");
}

function BankSummary({
    cardIds,
    goal,
    onOpen,
}: {
    cardIds: string[];
    goal: number;
    onOpen: () => void;
}) {
    const lookup = useCatalogue();
    const total = bankTotal(lookup, cardIds);
    const reached = total >= goal;
    return (
        <button
            type="button"
            onClick={onOpen}
            data-bank-column
            className="grid min-w-0 justify-items-end gap-1 rounded-md text-right outline-none transition-colors hover:text-gold focus-visible:ring-2 focus-visible:ring-gold/60"
        >
            <span className={COL_LABEL}>Bank</span>
            <span
                className={cn(
                    "text-sm leading-snug font-medium tabular-nums",
                    total === 0 ? "text-muted-foreground" : reached ? "text-success" : "text-gold"
                )}
            >
                {total === 0 ? "Empty" : `${total}M`}
            </span>
        </button>
    );
}
