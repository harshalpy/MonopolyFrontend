import { z } from "zod";

export const httpUrl = z.url({ protocol: /^https?$/, error: "must be an http(s) URL" });

const realtimeUrl = z
    .url({ protocol: /^(https?|wss?)$/, error: "must be an http(s) or ws(s) URL" })
    .default("ws://127.0.0.1:6061/ws");

export function realtimeOrigin(value: string | undefined) {
    const result = realtimeUrl.safeParse(value || undefined);
    if (!result.success) {
        throw new Error(
            `Invalid environment configuration: REALTIME_URL ${result.error.issues[0]?.message}`
        );
    }
    return new URL(result.data).origin;
}
