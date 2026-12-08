"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { threatOf } from "./table-utils";
import { OpenCards } from "./player-cards";
import { ThreatRing } from "./threat-ring";
import { TeammateHand } from "./team-parts";
import { PlayerStats } from "./player-stats";
import { Badge } from "@/components/ui/badge";
import { CardSummary } from "./player-summary";
import { PlayerDetails } from "./player-details";
import { useCatalogue } from "../catalogue-context";
import { PlayerHeader, type Teammate } from "./player-header";
import type { Intent, SeatInfo, SeatView, PublicPlayer } from "../game-types";
import { TableMoveDialog, type TableMove, type MovePicker } from "./table-moves";

type PlayerTableProps = {
    player: PublicPlayer;
    seat: SeatInfo | undefined;
    active: boolean;
    goals: SeatView["goals"];
    playsLeft: number | null;
    compact?: boolean;
    showCards?: boolean;
    turnRing?: boolean;
    teammate?: Teammate;
    moves?: ReadonlyMap<string, TableMove[]>;
    onIntent?: (intent: Intent) => void;
};

function useMovePicker(moves: PlayerTableProps["moves"], onIntent: PlayerTableProps["onIntent"]) {
    const [picked, setPicked] = useState<string | null>(null);
    const options = picked ? (moves?.get(picked) ?? []) : [];
    const picker: MovePicker | undefined =
        moves && onIntent && moves.size > 0
            ? { movable: new Set(moves.keys()), pick: setPicked }
            : undefined;
    return {
        picker,
        dialog: {
            cardId: options.length > 0 ? picked : null,
            moves: options,
            onClose: () => setPicked(null),
            onChoose: (intent: Intent) => {
                setPicked(null);
                onIntent?.(intent);
            },
        },
    };
}

function frameTone(ringOn: boolean, oneAway: boolean, teammate: Teammate) {
    if (ringOn)
        return "border-gold/70 shadow-[0_0_0_1px_rgb(232_182_90/35%),0_0_34px_rgb(232_182_90/28%),0_14px_34px_-14px_rgb(0_0_0/90%)]";
    if (oneAway)
        return "border-coral/60 shadow-[0_0_26px_rgb(239_83_80/22%),0_14px_34px_-14px_rgb(0_0_0/90%)]";
    return teammate === "partner" ? "border-emerald/50" : "border-white/10";
}

export function PlayerTable({
    player,
    seat,
    active,
    goals,
    playsLeft,
    compact: _compact = false,
    showCards = false,
    turnRing = true,
    teammate,
    moves,
    onIntent,
}: PlayerTableProps) {
    const name = seat?.name ?? `Seat ${player.seat}`;
    const [details, setDetails] = useState(false);
    const threat = threatOf(useCatalogue(), player, goals);
    const { picker, dialog } = useMovePicker(moves, onIntent);
    const ringOn = turnRing && active;
    const open = () => setDetails(true);
    return (
        <section
            aria-label={name}
            data-seat={player.seat}
            className={cn(
                "relative grid min-w-0 content-start gap-2 overflow-visible rounded-2xl border bg-[linear-gradient(180deg,rgb(8_20_14/82%),rgb(4_10_7/88%))] p-2.5 shadow-[0_14px_34px_-14px_rgb(0_0_0/90%),inset_0_1px_0_rgb(255_255_255/6%)] backdrop-blur-md transition-[border-color,box-shadow] duration-300",
                showCards ? "w-max max-w-full" : "w-full",
                frameTone(ringOn, threat.oneAway, teammate)
            )}
        >
            {threat.oneAway ? (
                <Badge className="absolute top-0 right-3 z-20 -translate-y-1/2 animate-pulse border-coral/50 bg-[#120806] text-coral shadow-[0_6px_16px_-6px_rgb(239_83_80/60%)]">
                    One away
                </Badge>
            ) : null}
            <PlayerHeader
                name={name}
                seat={seat}
                onOpen={open}
                teammate={teammate}
                trailing={
                    <div className="flex items-center gap-1.5">
                        <ThreatRing {...threat} />
                        <PlayerStats player={player} goals={goals} playsLeft={playsLeft} compact />
                    </div>
                }
            />
            <PlayerDetails
                open={details}
                onOpenChange={setDetails}
                player={player}
                seat={seat}
                goals={goals}
            />
            <div className="min-w-0 overflow-visible">
                {showCards ? (
                    <OpenCards
                        sets={player.sets}
                        bank={player.bank}
                        goal={goals.cashToWin}
                        picker={picker}
                    />
                ) : (
                    <CardSummary
                        sets={player.sets}
                        bank={player.bank}
                        goal={goals.cashToWin}
                        onOpen={open}
                    />
                )}
            </div>
            {player.hand ? <TeammateHand cardIds={player.hand} /> : null}
            {picker ? <TableMoveDialog {...dialog} sets={player.sets} /> : null}
        </section>
    );
}
