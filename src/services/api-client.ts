import "server-only";
import { z } from "zod";
import { env } from "@/lib/env";

const errorBodySchema = z.object({
    error: z.object({ code: z.string(), message: z.string(), requestId: z.string() }),
});

class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly requestId: string | undefined;

    constructor(status: number, code: string, message: string, requestId?: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.requestId = requestId;
    }
}

export async function apiRequest<T>(path: string, schema: z.ZodType<T>, timeoutMs = 5_000) {
    const res = await fetch(new URL(path, env.API_BASE_URL), {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
    });
    const body: unknown = await res.json().catch(() => undefined);

    if (!res.ok) {
        const parsed = errorBodySchema.safeParse(body);
        if (parsed.success) {
            const { code, message, requestId } = parsed.data.error;
            throw new ApiError(res.status, code, message, requestId);
        }
        throw new ApiError(res.status, "UNKNOWN", `API request failed with ${res.status}`);
    }
    return schema.parse(body);
}
