import { assetUrl } from "@/lib/asset-url";
import type { CoinTables } from "@/schemas/game";

export type Format = CoinTables["formats"][number];
export type Tier = CoinTables["tiers"][number];

export const TIME_LABEL = { "10m": "10 min", "15m": "15 min", "untilWin": "Until win" } as const;

export const n = (value: number) => value.toLocaleString("en");

export const coinArt = (tier: string) =>
    ["bronze", "silver", "gold", "diamond"].includes(tier)
        ? assetUrl(`/coins/${tier}.png`)
        : assetUrl("/coins/gold.png");

export const prizeOf = (tier: Tier, format: Format) =>
    (tier.entry * format.players) / (format.teams ? 2 : 1);
