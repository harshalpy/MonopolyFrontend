import type { NextConfig } from "next";
import { AD_PAGES } from "./src/lib/ad-pages";
import withBundleAnalyzer from "@next/bundle-analyzer";
import { realtimeOrigin as parseRealtimeOrigin } from "./src/lib/config-urls";

const apiBaseUrl = new URL(process.env.API_BASE_URL ?? "http://127.0.0.1:6060").origin;
const realtimeOrigin = parseRealtimeOrigin(process.env.REALTIME_URL);
const isDev = process.env.NODE_ENV !== "production";
const TURNSTILE = "https://challenges.cloudflare.com";
const VERCEL_DEV_SCRIPTS = "https://va.vercel-scripts.com";

function publicAssetOrigin() {
    const raw = process.env.NEXT_PUBLIC_ASSET_BASE_URL?.trim();
    if (!raw) return null;
    try {
        return new URL(raw);
    } catch {
        return null;
    }
}

const assetOrigin = publicAssetOrigin();

type Directives = Record<string, string[]>;

const baseDirectives: Directives = {
    "default-src": ["'self'"],
    "script-src": [
        "'self'",
        "'unsafe-inline'",
        TURNSTILE,
        ...(isDev ? ["'unsafe-eval'", VERCEL_DEV_SCRIPTS] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...(assetOrigin ? [assetOrigin.origin] : [])],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", realtimeOrigin, TURNSTILE, ...(isDev ? ["ws:", "wss:"] : [])],
    "frame-src": [TURNSTILE],
    "media-src": ["'self'"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
};

const adsenseDirectives: Directives = {
    "script-src": [
        "https://pagead2.googlesyndication.com",
        "https://*.googlesyndication.com",
        "https://*.google.com",
        "https://*.doubleclick.net",
    ],
    "img-src": ["https://*.googlesyndication.com", "https://*.g.doubleclick.net"],
    "connect-src": [
        "https://*.google.com",
        "https://*.doubleclick.net",
        "https://*.googlesyndication.com",
    ],
    "frame-src": [
        "https://googleads.g.doubleclick.net",
        "https://tpc.googlesyndication.com",
        "https://*.google.com",
    ],
};

function serializeCsp(...sets: Directives[]) {
    const merged = new Map<string, string[]>();
    for (const set of sets) {
        for (const [name, values] of Object.entries(set)) {
            merged.set(name, [...(merged.get(name) ?? []), ...values]);
        }
    }
    return [...merged].map(([name, values]) => `${name} ${values.join(" ")}`).join("; ");
}

const CSP_HEADER = "Content-Security-Policy";

const securityHeaders = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
    { key: CSP_HEADER, value: serializeCsp(baseDirectives) },
];

const adPageHeaders = [{ key: CSP_HEADER, value: serializeCsp(baseDirectives, adsenseDirectives) }];

/** Match CDN sync (`immutable` 1y) so local `/public` fallback caches the same way. */
const artCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
const ART_FOLDERS = ["achievements", "cards", "bots", "coins", "brand", "illustrations", "audio"];

const nextConfig: NextConfig = {
    cacheComponents: true,
    // Avoid prefetching heavy room RSC payloads from marketing /play links.
    partialPrefetching: false,
    typedRoutes: true,
    reactCompiler: true,
    poweredByHeader: false,
    reactStrictMode: true,
    allowedDevOrigins: ["127.0.0.1"],
    images: {
        remotePatterns: [
            { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/a/**" },
            { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/a-/**" },
            ...(assetOrigin
                ? [
                      {
                          protocol: assetOrigin.protocol.replace(":", "") as "http" | "https",
                          hostname: assetOrigin.hostname,
                          pathname: `${assetOrigin.pathname.replace(/\/$/, "") || ""}/**`,
                      },
                  ]
                : []),
        ],
        formats: ["image/avif", "image/webp"],
        minimumCacheTTL: 2_592_000,
    },
    async headers() {
        return [
            { source: "/:path*", headers: securityHeaders },
            ...AD_PAGES.map((source) => ({ source, headers: adPageHeaders })),
            ...ART_FOLDERS.map((folder) => ({ source: `/${folder}/:path*`, headers: artCache })),
            {
                source: "/ads.txt",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=86400, stale-while-revalidate=604800",
                    },
                    { key: "Content-Type", value: "text/plain; charset=utf-8" },
                ],
            },
        ];
    },
    async rewrites() {
        return [
            // Public auth links in emails; Better Auth still serves handlers under /api/v1/auth.
            {
                source: "/auth/verify-email",
                destination: `${apiBaseUrl}/api/v1/auth/verify-email`,
            },
            {
                source: "/auth/reset-password/:token",
                destination: `${apiBaseUrl}/api/v1/auth/reset-password/:token`,
            },
            { source: "/api/:path*", destination: `${apiBaseUrl}/api/:path*` },
        ];
    },
};

export default withBundleAnalyzer({ enabled: process.env.ANALYZE === "true" })(nextConfig);
