import "server-only";
import { apiRequest } from "./api-client";
import { cacheTag, cacheLife } from "next/cache";
import { coinTablesSchema } from "@/schemas/game";

export async function getCoinTables() {
    "use cache";
    cacheLife("minutes");
    cacheTag("coin-tables");
    return apiRequest("/api/v1/coin-tables", coinTablesSchema).catch(() => null);
}
