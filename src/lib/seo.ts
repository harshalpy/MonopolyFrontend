import "server-only";
import { env } from "@/lib/env";
import { assetUrl } from "@/lib/asset-url";
import type { Metadata, MetadataRoute } from "next";

export const SITE = {
    name: "Deal Empire",
    url: env.SITE_URL.replace(/\/$/, ""),
    tagline: "Play Monopoly Deal online free",
    /** SERP meta description (~150–160 chars). */
    description:
        "Play Monopoly Deal online free in Deal Empire - browser multiplayer, bots, and friends. Collect sets, charge rent, and steal the deal. No download.",
    /** Longer copy for Open Graph, Twitter, and schema.org. */
    fullDescription:
        "Play Monopoly Deal online free with Deal Empire, a fast Monopoly Deal–style property card game in your browser. Collect district sets, charge rent, bank money, and steal the deal against friends, bots, or players worldwide. No download.",
    keywords: [
        "Deal Empire",
        "Monopoly Deal",
        "play Monopoly Deal online",
        "play Monopoly Deal online free",
        "Monopoly Deal online",
        "Monopoly Deal free",
        "Monopoly Deal multiplayer",
        "online Monopoly Deal",
        "Monopoly Deal browser",
        "Monopoly Deal no download",
        "Monopoly Deal with friends",
        "Monopoly Deal vs bots",
        "Monopoly Deal rules",
        "Monopoly Deal how to play",
        "Monopoly Deal rulebook",
        "Monopoly Deal cards",
        "Monopoly Deal card list",
        "Monopoly Deal card game",
        "Monopoly Deal alternative",
        "Monopoly Deal style game",
        "free Monopoly Deal online",
        "Monopoly Deal PC",
        "Monopoly Deal web",
        "property card game",
        "deal card game online",
        "free multiplayer card game",
        "card game with friends",
        "browser card game",
        "rent card game",
        "strategy card game online",
    ],
    image: {
        url: assetUrl("/brand/og-image.jpg"),
        width: 1200,
        height: 630,
        alt: "Deal Empire - play Monopoly Deal online free in the browser",
    },
    themeColor: "#050505",
} as const;

export const HOME_TITLE = `${SITE.name} · ${SITE.tagline}`;

type Share = { title: string; description: string; path?: `/${string}` };

export function shareMetadata({ title, description, path }: Share): Metadata {
    return {
        openGraph: {
            type: "website",
            siteName: SITE.name,
            locale: "en_US",
            url: path,
            title,
            description,
            images: [SITE.image],
        },
        twitter: { card: "summary_large_image", title, description, images: [SITE.image] },
    };
}

export function pageMetadata({ title, description, path }: Required<Share>): Metadata {
    return {
        title,
        description,
        alternates: { canonical: path },
        ...shareMetadata({ title: `${title} · ${SITE.name}`, description, path }),
    };
}

export function privateMetadata(title: string): Metadata {
    return { title, robots: { index: false, follow: false } };
}

/** Absolute site URL for a path, or passthrough when already absolute. */
export function absoluteUrl(path: string): string {
    if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;
    if (!path || path === "/") return SITE.url;
    return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Absolute asset URL (CDN or site origin). Never double-prefix absolute CDN URLs. */
export function absoluteAsset(path: string): string {
    return absoluteUrl(assetUrl(path));
}

export function breadcrumbList(crumbs: { name: string; path: string }[]) {
    return {
        "@type": "BreadcrumbList",
        "itemListElement": crumbs.map((crumb, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": crumb.name,
            "item": absoluteUrl(crumb.path),
        })),
    };
}

export function breadcrumbJsonLd(crumbs: { name: string; path: string }[]) {
    return { "@context": "https://schema.org", ...breadcrumbList(crumbs) };
}

type Frequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

export const INDEXED_ROUTES: {
    path: `/${string}`;
    priority: number;
    changeFrequency: Frequency;
}[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/play", priority: 0.9, changeFrequency: "weekly" },
    { path: "/how-to-play", priority: 0.9, changeFrequency: "monthly" },
    { path: "/rules", priority: 0.9, changeFrequency: "monthly" },
    { path: "/cards", priority: 0.8, changeFrequency: "monthly" },
    { path: "/modes", priority: 0.8, changeFrequency: "monthly" },
    { path: "/daily", priority: 0.7, changeFrequency: "daily" },
    { path: "/learn", priority: 0.7, changeFrequency: "monthly" },
    { path: "/coin-tables", priority: 0.7, changeFrequency: "monthly" },
    { path: "/online", priority: 0.6, changeFrequency: "daily" },
    { path: "/get-the-app", priority: 0.6, changeFrequency: "monthly" },
    { path: "/signup", priority: 0.5, changeFrequency: "yearly" },
];

export const PRIVATE_PATHS = [
    "/api/",
    "/auth/",
    "/turnstile",
    "/settings",
    "/profile",
    "/room/",
    "/players/",
    "/matches/",
    "/login",
    "/forgot-password",
    "/reset-password",
    "/dev/",
];

export function jsonLd(data: object) {
    return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
