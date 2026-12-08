import { call } from "./client";
import { walletSchema } from "@/schemas/stats";
import { coinQueueSchema, coinTablesSchema } from "@/schemas/game";

export const getCoinTables = () => call("/api/v1/coin-tables", coinTablesSchema);

export const getCoinQueue = () =>
    call("/api/v1/coin-tables/queue", coinQueueSchema).then((r) => r.queue);

export const joinCoinQueue = (tier: string, format: string) =>
    call("/api/v1/coin-tables/queue", coinQueueSchema, { tier, format }).then((r) => r.queue);

export const leaveCoinQueue = () =>
    call("/api/v1/coin-tables/queue", coinQueueSchema, {}, "DELETE").then((r) => r.queue);

export const getWallet = () => call("/api/v1/me/wallet", walletSchema).then((r) => r.wallet);

export const claimComeback = () =>
    call("/api/v1/me/wallet/comeback", walletSchema, {}).then((r) => r.wallet);
