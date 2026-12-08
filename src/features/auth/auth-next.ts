import type { Route } from "next";

const PLACEHOLDER_ORIGIN = "https://placeholder.invalid";

const hasUnsafeChar = (raw: string) =>
    [...raw].some((char) => {
        const code = char.charCodeAt(0);
        return code <= 0x1f || code === 0x7f || char === "\\";
    });

function isSameOrigin(raw: string) {
    try {
        return new URL(raw, PLACEHOLDER_ORIGIN).origin === PLACEHOLDER_ORIGIN;
    } catch {
        return false;
    }
}

export function safeCallbackUrl(raw: string | null | undefined, fallback: Route = "/"): Route {
    if (!raw || !raw.startsWith("/") || raw.startsWith("//") || hasUnsafeChar(raw)) {
        return fallback;
    }
    return isSameOrigin(raw) ? (raw as Route) : fallback;
}

export function withNext(path: "/login" | "/signup", next: string): Route {
    const safe = safeCallbackUrl(next);
    if (safe === "/") return path;
    return `${path}?next=${encodeURIComponent(safe)}` as Route;
}
