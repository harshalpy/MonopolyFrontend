import "server-only";
import { apiRequest } from "./api-client";
import { cacheTag, cacheLife } from "next/cache";
import { lessonsSchema } from "@/schemas/puzzles";

export async function getLessons() {
    "use cache";
    cacheTag("tutorial");
    // Minutes on a miss so /learn can prerender. A seconds lifetime stays a loading shell.
    cacheLife("minutes");
    const lessons = await apiRequest("/api/v1/tutorial", lessonsSchema).catch(() => null);
    if (lessons) cacheLife("hours");
    return lessons;
}
