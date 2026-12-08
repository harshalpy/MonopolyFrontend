import "server-only";
import { apiRequest } from "./api-client";
import { cacheTag, cacheLife } from "next/cache";
import { catalogueSchema, roomOptionsSchema } from "@/schemas/game";

export async function getCatalogue() {
    "use cache";
    cacheTag("catalogue");
    // Minutes on a miss so the page can prerender. A seconds lifetime stays a loading shell.
    cacheLife("minutes");
    const catalogue = await apiRequest("/api/v1/catalogue", catalogueSchema).catch(() => null);
    if (catalogue) cacheLife("hours");
    return catalogue;
}

export async function getRoomOptions() {
    "use cache";
    cacheTag("rooms");
    // Minutes on a miss so /play and /online prerender instead of blocking on a loading shell.
    cacheLife("minutes");
    const options = await apiRequest("/api/v1/rooms/options", roomOptionsSchema).catch(() => null);
    return options;
}

export async function requireRoomOptions() {
    const options = await getRoomOptions();
    if (!options) throw new Error("Room options are unavailable while the game server is down");
    return options;
}

export async function requireCatalogue() {
    const catalogue = await getCatalogue();
    if (!catalogue)
        throw new Error("The card catalogue is unavailable while the game server is down");
    return catalogue;
}

const MINUTES = { "10m": 10, "15m": 15 } as const;

export async function getRoomDefaults() {
    "use cache";
    cacheLife("minutes");
    cacheTag("rooms");
    const options = await getRoomOptions();
    if (!options) return null;
    const timed = options.timeLimits.options.flatMap((t) => (t === "untilWin" ? [] : [MINUTES[t]]));
    return {
        goal: { setsToWin: options.setsToWin.default, cashToWin: options.cashToWin.default },
        quickestMinutes: timed.length > 0 ? Math.min(...timed) : null,
    };
}
