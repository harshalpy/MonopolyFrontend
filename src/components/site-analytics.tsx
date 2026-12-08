"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const PRIVATE_PATHS: [RegExp, string][] = [
    [/^\/room\/[^/]+/, "/room/[code]"],
    [/^\/players\/[^/]+/, "/players/[id]"],
];

export function scrubAnalyticsEvent(event: BeforeSendEvent): BeforeSendEvent {
    const url = new URL(event.url);
    url.search = "";
    url.hash = "";
    for (const [pattern, route] of PRIVATE_PATHS) {
        url.pathname = url.pathname.replace(pattern, route);
    }
    return { ...event, url: url.toString() };
}

export function SiteAnalytics() {
    return <Analytics beforeSend={scrubAnalyticsEvent} />;
}
