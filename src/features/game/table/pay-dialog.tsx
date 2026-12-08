"use client";

import { cn } from "@/lib/utils";
import { BankBox } from "./bank-box";
import { CardFace } from "../card-face";
import { Countdown } from "./countdown";
import { Button } from "@/components/ui/button";
import { useState, type ReactNode } from "react";
import { useCatalogue } from "../catalogue-context";
import { bankTotal, isComplete } from "./table-utils";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import type { Prompt, GamePayload, PropertySet } from "../game-types";
import { CheckIcon, TimerIcon, ShieldIcon, HandCoinsIcon } from "lucide-react";
import { Dialog, DialogTitle, DialogContent, DialogDescription } from "@/components/ui/dialog";

type PayPromptData = Extract<Prompt, { kind: "pay" }>;

type PayDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    game: GamePayload;
    prompt: PayPromptData;
    onPay: (cardIds: string[]) => void;
    onVeto?: (() => void) | undefined;
    playedCardId?: string | undefined;
};

function payHint(bankCovers: boolean, bankCount: number) {
    if (bankCovers) return "Pay from your bank. No change is given.";
    if (bankCount === 0) return "Tap properties to pay. No change is given.";
    return "Spend your bank first, then properties if you still owe. No change is given.";
}

function propsNote(bankCovers: boolean, propsOpen: boolean) {
    if (bankCovers) return "Bank covers this bill";
    if (propsOpen) return undefined;
    return "Spend your bank first";
}

function nextPicked(ids: string[], id: string, bank: string[], bankCovers: boolean) {
    const inBank = bank.includes(id);
    if (ids.includes(id)) {
        if (!inBank) return ids.filter((x) => x !== id);
        return ids.filter((x) => x !== id && bank.includes(x));
    }
    if (!inBank && (bankCovers || !bank.every((b) => ids.includes(b)))) return ids;
    return [...ids, id];
}

export function PayDialog({
    open,
    onOpenChange,
    game,
    prompt,
    onPay,
    onVeto,
    playedCardId,
}: PayDialogProps) {
    const lookup = useCatalogue();
    const [picked, setPicked] = useState<string[]>(prompt.suggested);
    const me = game.view.players[game.view.you.seat];
    const payable = (ids: string[]) => ids.filter((id) => (lookup.card(id)?.value ?? 0) > 0);
    const bank = payable(me?.bank ?? []);
    const sets = (me?.sets ?? []).filter((set) => payable(cardsOf(set)).length > 0);
    const everything = [...bank, ...sets.flatMap((set) => payable(cardsOf(set)))];
    const total = bankTotal(lookup, picked);
    const due = prompt.amountDue;
    const bankCovers = bankTotal(lookup, bank) >= due;
    const propsOpen = !bankCovers && bank.every((id) => picked.includes(id));
    const enough = total >= due || picked.length === everything.length;
    const toggle = (id: string) => setPicked((ids) => nextPicked(ids, id, bank, bankCovers));
    const played = playedCardId ? lookup.card(playedCardId) : undefined;
    const howToPay = payHint(bankCovers, bank.length);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[88svh] max-w-3xl flex-col gap-0 overflow-hidden border-white/10 bg-[#0b0b0b]/95 p-0 backdrop-blur-xl sm:max-w-3xl">
                <PayHeader
                    game={game}
                    due={due}
                    playedCardId={playedCardId}
                    description={played ? `${played.name} - ${howToPay}` : howToPay}
                    deadline={game.deadlines.promptEndsAt}
                />

                <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto px-6 py-5">
                    <Group title="Your bank">
                        <BankBox
                            total={bankTotal(lookup, bank)}
                            goal={game.view.goals.cashToWin}
                            count={bank.length}
                        >
                            {bank.map((id) => (
                                <Pick
                                    key={id}
                                    cardId={id}
                                    picked={picked.includes(id)}
                                    onToggle={toggle}
                                />
                            ))}
                        </BankBox>
                    </Group>
                    <Group title="Your properties" note={propsNote(bankCovers, propsOpen)}>
                        <PropertyPicks
                            sets={sets}
                            picked={picked}
                            payable={payable}
                            locked={!propsOpen}
                            onToggle={toggle}
                        />
                    </Group>
                </div>

                <PayFooter
                    total={total}
                    due={due}
                    enough={enough}
                    onVeto={onVeto}
                    onPay={() => onPay(picked)}
                />
            </DialogContent>
        </Dialog>
    );
}

function PayHeader({
    game,
    due,
    playedCardId,
    description,
    deadline,
}: {
    game: GamePayload;
    due: number;
    playedCardId: string | undefined;
    description: string;
    deadline: number | null;
}) {
    return (
        <header className="flex items-start gap-4 border-b border-white/10 px-6 pt-5 pb-4 pr-14">
            {playedCardId ? (
                <CardFace cardId={playedCardId} size="sm" className="rotate-[-4deg]" />
            ) : (
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-coral/10 text-coral ring-1 ring-coral/30">
                    <HandCoinsIcon className="size-5" />
                </span>
            )}
            <div className="grid min-w-0 flex-1 gap-1">
                <DialogTitle className="text-xl font-semibold">
                    Pay {due}M to {payeeName(game)}
                </DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </div>
            {deadline === null ? null : (
                <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-sm font-semibold text-gold tabular-nums">
                    <TimerIcon className="size-3.5" />
                    <Countdown deadline={deadline} />
                </span>
            )}
        </header>
    );
}

function PropertyPicks({
    sets,
    picked,
    payable,
    locked,
    onToggle,
}: {
    sets: PropertySet[];
    picked: string[];
    payable: (ids: string[]) => string[];
    locked: boolean;
    onToggle: (id: string) => void;
}) {
    if (sets.length === 0) return <Empty>No properties you can pay with.</Empty>;
    return (
        <div className="flex flex-wrap gap-3">
            {sets.map((set) => (
                <SetPicks
                    key={set.id}
                    set={set}
                    picked={picked}
                    payable={payable}
                    locked={locked}
                    onToggle={onToggle}
                />
            ))}
        </div>
    );
}

function PayFooter({
    total,
    due,
    enough,
    onVeto,
    onPay,
}: {
    total: number;
    due: number;
    enough: boolean;
    onVeto: (() => void) | undefined;
    onPay: () => void;
}) {
    return (
        <footer className="flex items-center gap-5 border-t border-white/10 bg-white/[0.03] px-6 py-4">
            <PaySummary total={total} due={due} enough={enough} />
            {onVeto ? (
                <Button
                    variant="outline"
                    className="h-12 shrink-0 rounded-xl border-gold/40 px-5 text-gold hover:bg-gold/10 hover:text-gold"
                    onClick={onVeto}
                >
                    <ShieldIcon data-icon="inline-start" /> Play Veto
                </Button>
            ) : null}
            <Button
                className={cn(PRIMARY_BUTTON, "h-12 w-auto shrink-0 px-8")}
                disabled={!enough}
                onClick={onPay}
            >
                Pay {total}M
            </Button>
        </footer>
    );
}

const cardsOf = (set: PropertySet) => set.cards.map((c) => c.cardId);

export function payeeName(game: GamePayload) {
    const seat = game.view.pending?.sourceSeat;
    return seat === undefined ? "the table" : (game.seats[seat]?.name ?? `Seat ${seat}`);
}

function summaryNote(total: number, due: number, enough: boolean) {
    if (!enough) return `Pick ${due - total}M more`;
    if (total < due) return "That's everything you have";
    return total > due ? `You'll overpay by ${total - due}M` : "Exactly right";
}

function PaySummary({ total, due, enough }: { total: number; due: number; enough: boolean }) {
    const fill = due > 0 ? Math.min(100, (total / due) * 100) : 100;
    return (
        <div className="grid min-w-0 flex-1 gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-2xl font-semibold tabular-nums">
                    <span className={enough ? "text-success" : "text-coral"}>{total}M</span>
                    <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                        of {due}M
                    </span>
                </span>
                <span className="truncate text-sm text-muted-foreground">
                    {summaryNote(total, due, enough)}
                </span>
            </div>
            <span className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <span
                    className={cn(
                        "block h-full rounded-full transition-[width] duration-300",
                        enough ? "bg-success" : "bg-coral"
                    )}
                    style={{ width: `${fill}%` }}
                />
            </span>
        </div>
    );
}

function SetPicks({
    set,
    picked,
    payable,
    locked,
    onToggle,
}: {
    set: PropertySet;
    picked: string[];
    payable: (ids: string[]) => string[];
    locked: boolean;
    onToggle: (id: string) => void;
}) {
    const lookup = useCatalogue();
    const complete = isComplete(lookup, set);
    return (
        <div
            className={cn(
                "grid content-start gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3",
                locked && "opacity-50"
            )}
        >
            <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">{lookup.districtName(set.district)}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                    {set.cards.length}/{lookup.setSize(set.district)}
                </span>
                {complete ? (
                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-[0.65rem] font-semibold text-success">
                        Complete
                    </span>
                ) : null}
            </div>
            <div
                className={cn(
                    "flex items-end",
                    payable(cardsOf(set)).length < 2 && "flex-wrap gap-2"
                )}
            >
                {payable(cardsOf(set)).map((id, i, all) => (
                    <Pick
                        key={id}
                        cardId={id}
                        asDistrict={set.cards.find((c) => c.cardId === id)?.asDistrict}
                        picked={picked.includes(id)}
                        locked={locked}
                        onToggle={onToggle}
                        className={all.length >= 2 && i > 0 ? "-ml-11" : undefined}
                    />
                ))}
            </div>
        </div>
    );
}

function Pick({
    cardId,
    asDistrict,
    picked,
    locked = false,
    onToggle,
    className,
}: {
    cardId: string;
    asDistrict?: string | undefined;
    picked: boolean;
    locked?: boolean;
    onToggle: (id: string) => void;
    className?: string;
}) {
    const { card } = useCatalogue();
    const info = card(cardId);
    const label = info && info.type !== "money" ? info.name : null;
    return (
        <button
            type="button"
            aria-pressed={picked}
            aria-disabled={locked || undefined}
            disabled={locked}
            aria-label={`${info?.name ?? "Card"}, ${info?.value ?? 0}M`}
            onClick={() => onToggle(cardId)}
            className={cn(
                "relative z-0 grid justify-items-center gap-1 rounded-lg outline-none transition-[opacity,filter,box-shadow] duration-150 hover:z-10 focus-visible:ring-2 focus-visible:ring-gold disabled:pointer-events-none",
                picked
                    ? "shadow-[0_0_0_2px_var(--color-gold),0_0_22px_rgb(232_182_90/40%)]"
                    : "opacity-60 saturate-50 hover:opacity-100 hover:saturate-100",
                className
            )}
        >
            <span className="relative">
                <CardFace
                    cardId={cardId}
                    asDistrict={asDistrict}
                    size="md"
                    className="w-[4.5rem] drop-shadow-none"
                />
                {picked ? (
                    <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-gold text-[#1b1206] shadow">
                        <CheckIcon className="size-3.5" strokeWidth={3} />
                    </span>
                ) : null}
            </span>
            {label ? (
                <span className="max-w-[5.5rem] text-center text-[0.65rem] leading-tight font-medium text-muted-foreground">
                    {label}
                </span>
            ) : null}
        </button>
    );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
    return (
        <section className="grid gap-2.5">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                {title}
                {note ? (
                    <span className="tracking-normal text-foreground/70 normal-case">· {note}</span>
                ) : null}
            </h3>
            {children}
        </section>
    );
}

function Empty({ children }: { children: ReactNode }) {
    return <p className="text-sm text-muted-foreground">{children}</p>;
}
