/** Path segment match even when a URL prefixes a bucket path (e.g. /empiredeal/bots/…). */
const STATIC_IN_PATH = /(?:^|\/)(?:achievements|bots|brand|cards|coins|illustrations)\//;

// Shipped art stays on this host. The Neon bucket behind the asset base URL is gone.
export function assetUrl(path: string): string {
    if (!path) return path;
    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("data:") ||
        path.startsWith("blob:") ||
        path.startsWith("/api/")
    ) {
        return path;
    }
    return path.startsWith("/") ? path : `/${path}`;
}

/** True for shipped public/CDN art that should skip `/_next/image` (already sized + immutable). */
export function isStaticAssetUrl(url: string): boolean {
    if (!url) return false;
    if (
        url.startsWith("/api/") ||
        url.startsWith("data:") ||
        url.startsWith("blob:") ||
        url.startsWith("http://lh3.googleusercontent.com") ||
        url.startsWith("https://lh3.googleusercontent.com")
    ) {
        return false;
    }
    try {
        const path =
            url.startsWith("http://") || url.startsWith("https://")
                ? new URL(url).pathname
                : (url.split("?")[0] ?? url);
        return STATIC_IN_PATH.test(path);
    } catch {
        return false;
    }
}
