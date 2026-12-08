import type { CoinTables } from "@/schemas/game";

export type RoomDefaults = {
    goal: { setsToWin: number; cashToWin: number };
    quickestMinutes: number | null;
} | null;

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];

const setsWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

export function listText(items: readonly string[]) {
    if (items.length <= 1) return items.join("");
    return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

export function winHeadline(defaults: RoomDefaults) {
    if (!defaults) return "Complete sets. Bank cash. Win.";
    const { setsToWin, cashToWin } = defaults.goal;
    return `${setsWord(setsToWin)} sets and ${cashToWin}M wins.`;
}

export function winSentence(defaults: RoomDefaults) {
    if (!defaults) return "Enough full sets and a full bank wins.";
    const { setsToWin, cashToWin } = defaults.goal;
    return `${setsWord(setsToWin)} full sets and ${cashToWin}M in the bank wins.`;
}

export function goalInvite(defaults: RoomDefaults) {
    if (!defaults) return "Build full sets and fill your bank to win.";
    const { setsToWin, cashToWin } = defaults.goal;
    return `Build ${setsWord(setsToWin).toLowerCase()} sets and bank ${cashToWin}M to win.`;
}

export function matchLength(defaults: RoomDefaults) {
    const minutes = defaults?.quickestMinutes;
    return minutes ? `${minutes}-minute matches` : "Quick matches";
}

const soloFormats = (tables: CoinTables | null) =>
    tables?.enabled ? tables.formats.filter((f) => !f.teams) : [];

export const coinFormatLabels = (tables: CoinTables | null) =>
    soloFormats(tables).map((f) => f.label);

export function teamsFormatLabel(tables: CoinTables | null) {
    const teams = tables?.enabled ? tables.formats.find((f) => f.teams) : undefined;
    if (!teams) return null;
    return soloFormats(tables).find((f) => f.players === teams.players)?.label ?? null;
}

export function sampleWin(tables: CoinTables | null) {
    const formats = soloFormats(tables);
    const tier = tables?.tiers[1] ?? tables?.tiers[0];
    const format = formats[1] ?? formats[0];
    if (!tier || !format) return null;
    return {
        coins: tier.entry * (format.players - 1),
        label: `${tier.name} ${format.label} table won`,
    };
}
