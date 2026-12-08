import { z } from "zod";

const errorSchema = z.object({
    error: z.object({ code: z.string().optional(), message: z.string() }),
});

const TIMEOUT_MS = 10_000;

export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number,
        readonly code = "UNKNOWN"
    ) {
        super(message);
        this.name = "ApiError";
    }
}

type Method = "POST" | "PUT" | "DELETE";

export function retryMessage(retryAfter: string | null) {
    const seconds = Number(retryAfter);
    const wait =
        Number.isFinite(seconds) && seconds > 0
            ? `in ${Math.ceil(seconds)} ${Math.ceil(seconds) === 1 ? "second" : "seconds"}`
            : "in a moment";
    return `You're going a little fast. Try again ${wait}.`;
}

function failure(res: Response, json: unknown) {
    const parsed = errorSchema.safeParse(json);
    const code = parsed.success ? (parsed.data.error.code ?? "UNKNOWN") : "UNKNOWN";
    if (res.status === 429)
        return new ApiError(retryMessage(res.headers.get("Retry-After")), 429, "RATE_LIMITED");
    const message = parsed.success ? parsed.data.error.message : "Something went wrong";
    return new ApiError(message, res.status, code);
}

async function send(path: string, init: RequestInit) {
    try {
        return await fetch(path, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
        if (error instanceof DOMException && error.name === "TimeoutError")
            throw new ApiError("The server took too long to answer. Try again.", 0, "TIMEOUT");
        throw new ApiError("Couldn't reach the server. Check your connection.", 0, "NETWORK");
    }
}

export async function call<T>(
    path: string,
    schema: z.ZodType<T>,
    body?: unknown,
    method: Method = "POST"
): Promise<T> {
    const res = await send(
        path,
        body === undefined
            ? { cache: "no-store" }
            : {
                  method,
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(body),
              }
    );
    const json: unknown = await res.json().catch(() => null);
    if (!res.ok) throw failure(res, json);
    return schema.parse(json);
}

export function withQuery(path: string, query: Record<string, string | number | undefined>) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query))
        if (value !== undefined) params.set(key, String(value));
    const search = params.toString();
    return search ? `${path}?${search}` : path;
}
