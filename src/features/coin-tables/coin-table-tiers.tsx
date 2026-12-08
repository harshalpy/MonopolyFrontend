"use client";

import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { CoinTables } from "@/schemas/game";
import { withNext } from "@/features/auth/auth-next";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { LockIcon, Loader2Icon, ChevronDownIcon } from "lucide-react";
import { n, coinArt, prizeOf, TIME_LABEL, type Tier, type Format } from "./coin-table-utils";

const COLUMNS = "grid grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_5.5rem] items-center gap-2 sm:gap-4";
const HEAD = "text-[0.65rem] font-medium tracking-[0.14em] text-muted-foreground uppercase";

type TierListProps = {
    catalogue: CoinTables;
    format: Format;
    openId: string;
    coins: number | null;
    signedIn: boolean;
    busy: boolean;
    onOpen: (id: string) => void;
    onJoin: (tier: Tier) => void;
};

export function TierList({ catalogue, format, openId, ...rest }: TierListProps) {
    return (
        <div className="grid gap-1.5">
            <div className={cn(COLUMNS, "px-3 pb-1")} aria-hidden="true">
                <span className={HEAD}>Tier</span>
                <span className={cn(HEAD, "text-right")}>Entry</span>
                <span className={cn(HEAD, "text-right")}>Pot</span>
                <span className={cn(HEAD, "pr-[1.375rem] text-right")}>
                    {format.teams ? "Each wins" : "Winner"}
                </span>
            </div>
            {catalogue.tiers.map((tier) => (
                <TierRow
                    key={tier.id}
                    tier={tier}
                    format={format}
                    open={tier.id === openId}
                    {...rest}
                />
            ))}
            <p className="px-1 pt-1 text-xs text-muted-foreground">
                {format.players} players · {TIME_LABEL[format.timeLimit]} clock
                {format.teams ? " · two teams of two, the winning pair splits the pot" : ""}
            </p>
        </div>
    );
}

type TierRowProps = Omit<TierListProps, "catalogue" | "openId"> & { tier: Tier; open: boolean };

function TierRow({ tier, format, open, coins, onOpen, ...rest }: TierRowProps) {
    const locked = coins !== null && coins < tier.entry;
    const detailsId = `tier-${tier.id}-details`;
    return (
        <div
            className={cn(
                "overflow-hidden rounded-2xl border transition-[border-color,background-color,box-shadow]",
                open
                    ? "border-gold/60 bg-gold/[0.07] shadow-[0_0_34px_-12px_rgb(232_182_90/60%)]"
                    : "border-white/[0.06] bg-white/[0.025] hover:border-gold/30"
            )}
        >
            <button
                type="button"
                aria-expanded={open}
                aria-controls={detailsId}
                onClick={() => onOpen(tier.id)}
                className={cn(COLUMNS, "w-full px-3 py-2.5 text-left")}
            >
                <span className="flex min-w-0 items-center gap-3">
                    <Image
                        src={coinArt(tier.id)}
                        alt=""
                        width={40}
                        height={40}
                        className={cn("size-10 shrink-0", locked && "opacity-60 grayscale-[40%]")}
                    />
                    <span className="truncate text-base font-semibold">{tier.name}</span>
                    {locked ? (
                        <LockIcon
                            className="size-3.5 shrink-0 text-muted-foreground"
                            aria-label="Not enough Coins"
                        />
                    ) : null}
                </span>
                <span className="text-right tabular-nums">{n(tier.entry)}</span>
                <span className="text-right text-muted-foreground tabular-nums">
                    {n(tier.entry * format.players)}
                </span>
                <span className="flex items-center justify-end gap-1.5 text-lg font-bold text-gold tabular-nums">
                    {n(prizeOf(tier, format))}
                    <ChevronDownIcon
                        aria-hidden="true"
                        className={cn(
                            "size-4 shrink-0 text-muted-foreground transition-transform",
                            open && "rotate-180 text-gold"
                        )}
                    />
                </span>
            </button>
            {open ? (
                <TierDetails id={detailsId} tier={tier} format={format} coins={coins} {...rest} />
            ) : null}
        </div>
    );
}

type TierDetailsProps = Pick<TierListProps, "coins" | "signedIn" | "busy" | "onJoin"> & {
    id: string;
    tier: Tier;
    format: Format;
};

function TierDetails({ id, tier, format, coins, signedIn, busy, onJoin }: TierDetailsProps) {
    const short = coins !== null && coins < tier.entry;
    const rows = [
        { label: "Table", value: `${tier.name} ${format.label} · ${TIME_LABEL[format.timeLimit]}` },
        {
            label: format.teams ? "Each winner collects" : "Winner collects",
            value: `${n(prizeOf(tier, format))} Coins`,
        },
    ];
    return (
        <div id={id} className="grid gap-3 border-t border-gold/15 px-3 pt-3 pb-3.5">
            <dl className="grid gap-1.5 text-sm">
                {rows.map((row) => (
                    <div key={row.label} className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">{row.label}</dt>
                        <dd className="font-semibold tabular-nums">{row.value}</dd>
                    </div>
                ))}
            </dl>
            <p className="text-xs leading-relaxed text-muted-foreground">
                The entry is taken when the table fills and the match starts. Leaving a started
                match forfeits it; a No-Coin-Loss Shield gives it back if you lose.
            </p>
            {signedIn ? (
                <Button
                    size="lg"
                    className={PRIMARY_BUTTON}
                    disabled={busy || short}
                    onClick={() => onJoin(tier)}
                >
                    {busy ? <Loader2Icon className="animate-spin" /> : null}
                    {short
                        ? `Need ${n(tier.entry - (coins ?? 0))} more Coins`
                        : `Join a ${tier.name} ${format.label} table`}
                </Button>
            ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                    <Button size="lg" className={PRIMARY_BUTTON} asChild>
                        <Link href={withNext("/signup", "/coin-tables")}>Sign up to play</Link>
                    </Button>
                    <Button size="lg" variant="outline" className="h-11 rounded-xl" asChild>
                        <Link href={withNext("/login", "/coin-tables")}>Log in</Link>
                    </Button>
                </div>
            )}
        </div>
    );
}
