import "server-only";
import { apiRequest } from "./api-client";
import { cacheTag, cacheLife } from "next/cache";
import type { SocialProvider } from "@/schemas/auth";
import { authProvidersSchema } from "@/schemas/auth";

async function providersFromApi() {
    "use cache";
    cacheTag("auth-providers");
    // Minutes on a miss so /play can prerender. A seconds lifetime stays a loading shell.
    cacheLife("minutes");
    const providers = await apiRequest("/api/v1/auth/providers", authProvidersSchema).catch(
        () => null
    );
    if (providers) cacheLife("hours");
    return providers?.social ?? null;
}

export async function getSocialProviders(): Promise<SocialProvider[]> {
    return (await providersFromApi()) ?? [];
}
