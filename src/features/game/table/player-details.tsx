"use client";

import { cn } from "@/lib/utils";
import { BankBox } from "./bank-box";
import { BankCard } from "./bank-card";
import type { ReactNode } from "react";
import { SetCardFan } from "./set-card-fan";
import { Badge } from "@/components/ui/badge";
import { useCatalogue } from "../catalogue-context";
import { PlayerAvatar } from "@/components/player-avatar";
import { bankTotal, isComplete, completeCount } from "./table-utils";
import type { SeatInfo, SeatView, PropertySet, PublicPlayer } from "../game-types";
import { CheckIcon, LayersIcon, WalletIcon, Building2Icon, TrendingUpIcon } from "lucide-react";
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from "@/components/ui/dialog";

type PlayerDetailsProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    player: PublicPlayer;
    seat: SeatInfo | undefined;
    goals: SeatView["goals"];
};

export function PlayerDetails({ open, onOpenChange, player, seat, goals }: PlayerDetailsProps) {
    const lookup = useCatalogue();
    const name = seat?.name ?? `Seat ${player.seat}`;
    const bank = bankTotal(lookup, player.bank);
    const sets = completeCount(lookup, player.sets);
    const propertyValue = player.sets.reduce(
        (sum, set) =>
            sum + bankTotal(lookup, [...set.cards.map((c) => c.cardId), ...upgradesOf(set)]),
        0
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[88svh] max-w-4xl gap-5 overflow-y-auto border-white/10 bg-[#0b0b0b]/95 backdrop-blur-xl sm:max-w-4xl">
                <DialogHeader className="flex-row items-center gap-4 text-left">
                    <DetailsAvatar seat={seat} name={name} />
                    <div className="grid gap-1">
                        <DialogTitle className="flex items-center gap-2 text-2xl">
                            {name}
                            {seat?.away ? (
                                <Badge variant="outline" className="border-gold/40 text-gold">
                                    Away
                                </Badge>
                            ) : null}
                        </DialogTitle>
                        <DialogDescription>
                            {player.sets.length} property{" "}
                            {player.sets.length === 1 ? "set" : "sets"} on the table and{" "}
                            {player.bank.length} banked{" "}
                            {player.bank.length === 1 ? "card" : "cards"}.
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <SummaryRow
                    player={player}
                    goals={goals}
                    bank={bank}
                    sets={sets}
                    netWorth={bank + propertyValue}
                />

                {player.hand ? <TeammateHandSection cardIds={player.hand} /> : null}

                <Section title="Properties">
                    {player.sets.length === 0 ? (
                        <Empty>No properties yet.</Empty>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {player.sets.map((set) => (
                                <SetDetail key={set.id} set={set} />
                            ))}
                        </div>
                    )}
                </Section>

                <Section title="Bank">
                    <BankBox total={bank} goal={goals.cashToWin} count={player.bank.length}>
                        {player.bank.map((id) => (
                            <BankCard key={id} cardId={id} size="md" />
                        ))}
                    </BankBox>
                </Section>
            </DialogContent>
        </Dialog>
    );
}

function DetailsAvatar({ seat, name }: { seat: SeatInfo | undefined; name: string }) {
    return (
        <PlayerAvatar
            name={name}
            image={seat?.image}
            isBot={seat?.isBot}
            size={48}
            className="size-12 text-xl ring-2 ring-white/15"
            fallbackClassName="bg-white/10"
        />
    );
}

function SummaryRow({
    player,
    goals,
    bank,
    sets,
    netWorth,
}: {
    player: PublicPlayer;
    goals: SeatView["goals"];
    bank: number;
    sets: number;
    netWorth: number;
}) {
    return (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Summary
                icon={<Building2Icon />}
                label="Complete sets"
                value={`${sets}/${goals.setsToWin}`}
                done={sets >= goals.setsToWin}
            />
            <Summary
                icon={<WalletIcon />}
                label="Bank"
                value={`${bank}M`}
                hint={`of ${goals.cashToWin}M`}
                done={bank >= goals.cashToWin}
            />
            <Summary
                icon={<LayersIcon />}
                label="In hand"
                value={String(player.handCount)}
                hint={player.hand ? "teammate" : "hidden"}
            />
            <Summary icon={<TrendingUpIcon />} label="Net worth" value={`${netWorth}M`} />
        </div>
    );
}

function TeammateHandSection({ cardIds }: { cardIds: string[] }) {
    return (
        <Section title="Hand · your teammate">
            {cardIds.length === 0 ? (
                <Empty>No cards in hand.</Empty>
            ) : (
                <SetCardFan
                    overlap={false}
                    size="md"
                    faces={cardIds.map((cardId) => ({ key: cardId, cardId }))}
                />
            )}
        </Section>
    );
}

const upgradesOf = (set: PropertySet) =>
    [set.storefront, set.skyscraper].filter((id): id is string => id !== null);

function SetDetail({ set }: { set: PropertySet }) {
    const lookup = useCatalogue();
    const complete = isComplete(lookup, set);
    const size = lookup.setSize(set.district);
    const name = lookup.districtName(set.district);
    const group = lookup.districtGroup(set.district);
    const tint = lookup.districtColor(set.district);
    return (
        <div
            className={cn(
                "grid gap-2 rounded-2xl border p-3",
                complete ? "border-success/40 bg-success/[0.06]" : "border-white/10 bg-white/[0.03]"
            )}
        >
            <div className="flex items-center gap-2">
                <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full ring-1 ring-white/20"
                    style={{ backgroundColor: tint ?? "var(--gold)" }}
                />
                <span className="min-w-0 font-semibold">
                    {name}
                    {group ? (
                        <span className="font-normal text-muted-foreground">
                            {" "}
                            / {group} property
                        </span>
                    ) : null}
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                    {set.cards.length}/{size}
                </span>
                {complete ? (
                    <Badge className="ml-auto gap-1 bg-success/15 text-success">
                        <CheckIcon className="size-3" /> Complete
                    </Badge>
                ) : null}
            </div>
            <SetCardFan
                overlap={false}
                size="md"
                faces={[
                    ...set.cards.map((c) => ({
                        key: c.cardId,
                        cardId: c.cardId,
                        asDistrict: c.asDistrict,
                    })),
                    ...upgradesOf(set).map((id) => ({
                        key: id,
                        cardId: id,
                        className: "ring-1 ring-gold/50",
                    })),
                ]}
            />
        </div>
    );
}

function Summary({
    icon,
    label,
    value,
    hint,
    done,
}: {
    icon: ReactNode;
    label: string;
    value: string;
    hint?: string;
    done?: boolean;
}) {
    return (
        <div className="grid gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[0.65rem] font-medium tracking-[0.12em] text-muted-foreground uppercase [&_svg]:size-3.5">
                {icon}
                {label}
            </span>
            <span className={cn("text-xl font-semibold tabular-nums", done && "text-success")}>
                {value}
                {hint ? (
                    <span className="ml-1 text-xs font-normal text-muted-foreground">{hint}</span>
                ) : null}
            </span>
        </div>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="grid gap-2">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                {title}
            </h3>
            {children}
        </section>
    );
}

function Empty({ children }: { children: ReactNode }) {
    return <p className="text-sm text-muted-foreground">{children}</p>;
}
