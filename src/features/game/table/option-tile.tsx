"use client";

import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";
import type { Intent } from "../game-types";
import { intentLabel } from "../intent-label";
import type { LucideIcon } from "lucide-react";
import { GUIDE_GLOW, useGuide, GuideBadge, guideState, sameIntent } from "./guide";
import {
    HomeIcon,
    CoinsIcon,
    MoveIcon,
    SparklesIcon,
    WalletIcon,
    ArrowUpFromLineIcon,
    ChevronRightIcon,
} from "lucide-react";

export interface Names {
    card: (
        id: string
    ) => { name: string; value: number; type?: string; action?: string | undefined } | undefined;
    districtName: (id: string) => string;
    setName?: (setId: string) => string;
    districtColor?: (id: string) => string | undefined;
    rentOf?: (district: string) => number | undefined;
    setSize?: (district: string) => number;
    fullRent?: (district: string) => number | undefined;
    ownedIn?: (district: string) => number;
    payers?: number;
    seatName: (seat: number) => string;
}

function rentQuote(intent: Extract<Intent, { kind: "rent" }>, names: Names) {
    const base = names.rentOf?.(intent.district);
    if (base === undefined) return null;
    const each = base * 2 ** (intent.surgeCardIds?.length ?? 0);
    const payers = intent.targetSeat === undefined ? (names.payers ?? 1) : 1;
    return { each, total: each * payers, payers };
}

function districtOf(intent: Intent) {
    if (intent.kind === "lay" || intent.kind === "moveWild") return intent.asDistrict;
    if (intent.kind === "place") return intent.asDistrict ?? null;
    if (intent.kind === "rent") return intent.district;
    return null;
}

const TILE = {
    bank: "bg-white/[0.03] shadow-[inset_0_0_0_1px_rgb(255_255_255/10%)] hover:bg-white/[0.06] hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/25%)]",
    gold: "bg-linear-to-r from-gold/15 to-gold/[0.04] shadow-[inset_0_0_0_1px_rgb(232_182_90/45%)] hover:from-gold/25 hover:shadow-[inset_0_0_0_1px_rgb(232_182_90/70%)]",
    tint: "bg-linear-to-r from-(--tint)/40 via-(--tint)/15 to-(--tint)/[0.05] shadow-[inset_0_0_0_1px_rgb(255_255_255/12%)] hover:from-(--tint)/55 hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/25%)]",
};

const ICON_BOX = {
    bank: "bg-white/5 text-muted-foreground ring-white/10",
    gold: "bg-gold/15 text-gold ring-gold/30",
    tint: "bg-(--tint) text-black/75 ring-white/25",
};

const ACTION_DETAIL: Record<
    string,
    (target: string, names: Names, intent: Extract<Intent, { kind: "action" }>) => string
> = {
    windfall: () => "Draw 2 cards from the deck.",
    collectDues: (target) => `${target} pays you 5M.`,
    blockParty: () => "Every other player pays you 2M.",
    quickGrab: (target) => `Steal it from ${target}. Not from a full set.`,
    swapMeet: (target, names, intent) =>
        `Give ${names.card(intent.giveCardId ?? "")?.name ?? "a property"} to ${target} in exchange.`,
    hostileTakeover: (target) => `Take ${target}'s full set, upgrades included.`,
    storefront: () => "Adds 3M to this full set's rent.",
    skyscraper: () => "Adds 4M to this full set's rent.",
};

function setStatus(district: string, names: Names, nextCard: boolean) {
    const size = names.setSize?.(district) ?? 0;
    const have = names.ownedIn?.(district) ?? 0;
    if (size <= 0) return null;
    const after = nextCard ? Math.min(have + 1, size) : Math.min(have, size);
    const need = Math.max(0, size - after);
    return { size, after, need };
}

function rentDetail(intent: Extract<Intent, { kind: "rent" }>, names: Names) {
    const quote = rentQuote(intent, names);
    const surges = intent.surgeCardIds?.length ?? 0;
    const surge = surges ? `, doubled by Rent Surge (uses ${1 + surges} plays)` : "";
    if (!quote) {
        const who =
            intent.targetSeat === undefined
                ? "Every other player pays"
                : `${names.seatName(intent.targetSeat)} pays`;
        return `${who} your ${names.districtName(intent.district)} rent${surge}.`;
    }
    if (intent.targetSeat !== undefined)
        return `${names.seatName(intent.targetSeat)} pays you ${quote.each}M${surge}.`;
    return `Each of ${quote.payers} players pays you ${quote.each}M, up to ${quote.total}M in all${surge}.`;
}

function actionDetail(intent: Extract<Intent, { kind: "action" }>, names: Names) {
    const target = intent.targetSeat === undefined ? "" : names.seatName(intent.targetSeat);
    const action = names.card(intent.cardId)?.action ?? "";
    return ACTION_DETAIL[action]?.(target, names, intent) ?? "Play its effect.";
}

function bankDetail(cardId: string, names: Names) {
    const card = names.card(cardId);
    const adds = `Adds ${card?.value ?? 0}M to your bank.`;
    if (card?.type === "wild") return `${adds} You can lay it from the bank later (uses a play).`;
    if (card?.action === "storefront" || card?.action === "skyscraper")
        return `${adds} You can put it on a full set later (uses a play).`;
    return `${adds} Its action is lost.`;
}

function setBuildDetail(district: string, names: Names): string {
    const status = setStatus(district, names, true);
    const full = names.fullRent?.(district);
    const whenFull = full !== undefined ? ` · collect ${full}M rent when full` : "";
    if (!status)
        return `Builds your ${names.districtName(district)} set toward a full set${whenFull}.`;
    if (status.need === 0) return `Completes the set (${status.after}/${status.size})${whenFull}.`;
    return `${status.after}/${status.size} after this · ${status.need} more for a full set${whenFull}.`;
}

function detailOf(intent: Intent, names: Names): string {
    switch (intent.kind) {
        case "bank":
            return bankDetail(intent.cardId, names);
        case "place":
            return intent.asDistrict
                ? `${setBuildDetail(intent.asDistrict, names)} Uses 1 play.`
                : `Raises that set's rent. Uses 1 play.`;
        case "moveWild":
            return `${setBuildDetail(intent.asDistrict, names)} Uses 1 play.`;
        case "moveUpgrade":
            return "Uses 1 play.";
        case "bankUpgrade":
            return `Adds ${names.card(intent.cardId)?.value ?? 0}M to your bank. Uses 1 play.`;
        case "lay":
            return setBuildDetail(intent.asDistrict, names);
        case "rent":
            return rentDetail(intent, names);
        case "action":
            return actionDetail(intent, names);
        default:
            return "";
    }
}

const ICONS: Partial<Record<Intent["kind"], LucideIcon>> = {
    bank: WalletIcon,
    lay: HomeIcon,
    place: ArrowUpFromLineIcon,
    moveWild: MoveIcon,
    moveUpgrade: MoveIcon,
    bankUpgrade: WalletIcon,
    rent: CoinsIcon,
    action: SparklesIcon,
};

function lookOf(
    intent: Intent,
    names: Names
): { tint: string | undefined; look: keyof typeof TILE } {
    const district = districtOf(intent);
    const tint = district ? names.districtColor?.(district) : undefined;
    if (intent.kind === "bank" || intent.kind === "bankUpgrade") return { tint, look: "bank" };
    return { tint, look: tint ? "tint" : "gold" };
}

export function OptionTile({
    intent,
    names,
    onChoose,
}: {
    intent: Intent;
    names: Names;
    onChoose: (intent: Intent) => void;
}) {
    const guided = guideState(useGuide(), (g) => sameIntent(g.intent, intent));
    const Icon = ICONS[intent.kind] ?? SparklesIcon;
    const isBank = intent.kind === "bank";
    const title = isBank ? "Bank it" : intentLabel(intent, names);
    const { tint, look } = lookOf(intent, names);
    return (
        <button
            type="button"
            onClick={() => onChoose(intent)}
            style={tint ? ({ "--tint": tint } as CSSProperties) : undefined}
            className={cn(
                "group flex w-full items-center gap-3.5 rounded-2xl p-3.5 text-left transition-[background,box-shadow,opacity] focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none",
                TILE[look],
                guided === "on" && GUIDE_GLOW,
                guided === "off" && "opacity-50"
            )}
        >
            <span
                className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-xl ring-1",
                    ICON_BOX[look]
                )}
            >
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate font-semibold">{title}</span>
                <span className="text-sm text-muted-foreground">{detailOf(intent, names)}</span>
            </span>
            {guided === "on" ? <GuideBadge /> : null}
            {intent.kind === "rent" ? <RentBadge intent={intent} names={names} /> : null}
            <ChevronRightIcon
                className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                aria-hidden="true"
            />
        </button>
    );
}

function RentBadge({ intent, names }: { intent: Extract<Intent, { kind: "rent" }>; names: Names }) {
    const quote = rentQuote(intent, names);
    if (!quote) return null;
    return (
        <span className="grid shrink-0 justify-items-end leading-none">
            <span className="text-xl font-semibold text-gold tabular-nums">+{quote.total}M</span>
            {quote.payers > 1 ? (
                <span className="mt-1 text-[0.65rem] text-muted-foreground tabular-nums">
                    {quote.each}M × {quote.payers}
                </span>
            ) : null}
        </span>
    );
}
