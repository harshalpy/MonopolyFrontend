"use client";

import { cn } from "@/lib/utils";
import { CardFace } from "../card-face";
import { TargetFlow } from "./target-flow";
import { needsTarget } from "./target-steps";
import { useCatalogue } from "../catalogue-context";
import { OptionTile, type Names } from "./option-tile";
import { RentFlow, needsRentTarget } from "./rent-flow";
import type { Intent, SeatInfo, PublicPlayer } from "../game-types";
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from "@/components/ui/dialog";

type PlayDialogProps = {
    cardId: string | null;
    options: Intent[];
    seats: SeatInfo[];
    players: PublicPlayer[];
    youSeat: number;
    rent: Record<string, number>;
    payers: number;
    onChoose: (intent: Intent) => void;
    onClose: () => void;
};

const HOW_TO = {
    property: "Choose which district to lay it in.",
    wild: "Choose which district this wild counts as.",
    rent: "Pick the district first, then who pays.",
    action: "Play its effect, or bank it as money.",
    money: "Bank it as money.",
} as const;

export function PlayDialog({
    cardId,
    options,
    seats,
    players,
    youSeat,
    rent,
    payers,
    onChoose,
    onClose,
}: PlayDialogProps) {
    const lookup = useCatalogue();
    const card = cardId ? lookup.card(cardId) : undefined;
    const you = players.find((p) => p.seat === youSeat);
    const names = {
        card: lookup.card,
        districtName: lookup.districtName,
        districtColor: lookup.districtColor,
        rentOf: (district: string) => rent[district],
        setSize: lookup.setSize,
        fullRent: lookup.fullRent,
        ownedIn: (district: string) =>
            you?.sets.find((set) => set.district === district)?.cards.length ?? 0,
        payers,
        seatName: (s: number) => seats[s]?.name ?? `Seat ${s}`,
    };
    const plays = options.filter((o) => o.kind !== "bank");
    const bank = options.find((o) => o.kind === "bank");
    const stepped = needsTarget(plays) || needsRentTarget(plays);

    return (
        <Dialog open={cardId !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
            <DialogContent
                className={cn(
                    "max-h-[90svh] gap-6 overflow-y-auto border-white/10 bg-[#0b0b0b]/95 backdrop-blur-xl",
                    stepped ? "max-w-3xl sm:max-w-3xl" : "max-w-xl sm:max-w-xl"
                )}
            >
                <div className="flex gap-5">
                    {cardId ? (
                        <CardFace cardId={cardId} size="lg" className="rotate-[-4deg]" />
                    ) : null}
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-xl">{card?.name ?? "Play a card"}</DialogTitle>
                        <DialogDescription>
                            {card ? HOW_TO[card.type] : ""} Either choice uses 1 of your plays.
                        </DialogDescription>
                    </DialogHeader>
                </div>
                {plays.length === 0 && card?.type !== "money" ? (
                    <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-muted-foreground">
                        There&apos;s nothing to play it on right now. You can keep it for later, or
                        bank it.
                    </p>
                ) : null}
                <Plays
                    key={cardId}
                    plays={plays}
                    names={names}
                    players={players}
                    youSeat={youSeat}
                    onChoose={onChoose}
                    onClose={onClose}
                />
                {bank ? (
                    <BankChoice
                        bank={bank}
                        divider={plays.length > 0}
                        names={names}
                        onChoose={onChoose}
                    />
                ) : null}
            </DialogContent>
        </Dialog>
    );
}

type PlaysProps = {
    plays: Intent[];
    names: Names;
    players: PublicPlayer[];
    youSeat: number;
    onChoose: (intent: Intent) => void;
    onClose: () => void;
};

function Plays({ plays, names, players, youSeat, onChoose, onClose }: PlaysProps) {
    if (needsTarget(plays)) {
        return (
            <TargetFlow
                options={plays}
                players={players}
                youSeat={youSeat}
                seatName={names.seatName}
                onChoose={onChoose}
                onClose={onClose}
            />
        );
    }
    if (needsRentTarget(plays)) {
        return (
            <RentFlow
                options={plays}
                players={players}
                names={names}
                onChoose={onChoose}
                onClose={onClose}
            />
        );
    }
    if (plays.length === 0) return null;
    return (
        <div className="-m-2 grid max-h-84 gap-2.5 overflow-y-auto p-2">
            {plays.map((intent, i) => (
                <OptionTile key={i} intent={intent} names={names} onChoose={onChoose} />
            ))}
        </div>
    );
}

function BankChoice({
    bank,
    divider,
    names,
    onChoose,
}: {
    bank: Intent;
    divider: boolean;
    names: Names;
    onChoose: (intent: Intent) => void;
}) {
    return (
        <div className="grid gap-2.5">
            {divider ? (
                <div className="flex items-center gap-3 text-[0.7rem] tracking-[0.18em] text-muted-foreground uppercase">
                    <span className="h-px flex-1 bg-white/10" />
                    or
                    <span className="h-px flex-1 bg-white/10" />
                </div>
            ) : null}
            <OptionTile intent={bank} names={names} onChoose={onChoose} />
        </div>
    );
}
