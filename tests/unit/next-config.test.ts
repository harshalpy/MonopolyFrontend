// @vitest-environment node
import { it, vi, expect, describe, beforeAll } from "vitest";

type HeaderRule = { source: string; headers: { key: string; value: string }[] };

let rules: HeaderRule[] = [];

const matches = (source: string, path: string) =>
    source.endsWith("/:path*")
        ? path.startsWith(source.slice(0, -":path*".length)) || source === "/:path*"
        : source === path;

function headersFor(path: string) {
    const resolved: Record<string, string> = {};
    for (const rule of rules.filter((r) => matches(r.source, path))) {
        for (const { key, value } of rule.headers) resolved[key.toLowerCase()] = value;
    }
    return resolved;
}

const csp = (path: string) => headersFor(path)["content-security-policy"] ?? "";

let rewrites: { source: string; destination: string }[] = [];

beforeAll(async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("REALTIME_URL", "wss://ws.dealempire.test/ws");
    vi.stubEnv("API_BASE_URL", "https://api.dealempire.test");
    vi.resetModules();
    const { default: config } = await import("../../next.config");
    rules = (await config.headers?.()) ?? [];
    const rewritten = await config.rewrites?.();
    rewrites = Array.isArray(rewritten) ? rewritten : [];
});

describe("next.config headers", () => {
    it("matches the snapshot", () => {
        expect(rules).toMatchSnapshot();
    });

    it("proxies the public auth email paths and /api to the Backend", () => {
        expect(rewrites).toEqual([
            {
                source: "/auth/verify-email",
                destination: "https://api.dealempire.test/api/v1/auth/verify-email",
            },
            {
                source: "/auth/reset-password/:token",
                destination: "https://api.dealempire.test/api/v1/auth/reset-password/:token",
            },
            {
                source: "/api/:path*",
                destination: "https://api.dealempire.test/api/:path*",
            },
        ]);
    });

    it("sends HSTS, COOP, and the base security headers on every page", () => {
        for (const path of ["/", "/login", "/room/AB12CD", "/.well-known/assetlinks.json"]) {
            expect(headersFor(path)).toMatchObject({
                "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
                "cross-origin-opener-policy": "same-origin-allow-popups",
                "x-content-type-options": "nosniff",
                "x-frame-options": "DENY",
            });
        }
    });

    it.each(["/", "/how-to-play", "/rules", "/cards", "/modes", "/coin-tables", "/get-the-app"])(
        "allows AdSense on %s, alongside Turnstile and the game socket",
        (path) => {
            const policy = csp(path);
            expect(policy).toMatch(/script-src [^;]*https:\/\/pagead2\.googlesyndication\.com/);
            expect(policy).toMatch(/frame-src [^;]*https:\/\/googleads\.g\.doubleclick\.net/);
            expect(policy).toMatch(/img-src [^;]*https:\/\/\*\.g\.doubleclick\.net/);
            expect(policy).toMatch(/connect-src [^;]*https:\/\/\*\.doubleclick\.net/);
            expect(policy).toMatch(/connect-src [^;]*wss:\/\/ws\.dealempire\.test/);
            expect(policy).toContain("https://challenges.cloudflare.com");
        }
    );

    it.each([
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/settings",
        "/profile",
        "/players/abc",
        "/room/AB12CD",
        "/play",
        "/online",
        "/learn",
        "/daily",
        "/matches/abc",
        "/cards/extra",
    ])("keeps Google's ad hosts out of the CSP on %s", (path) => {
        const policy = csp(path);
        expect(policy).not.toMatch(/googlesyndication|doubleclick|google\.com/);
        expect(policy).toContain("frame-ancestors 'none'");
        expect(policy).not.toContain("'unsafe-eval'");
    });
});
