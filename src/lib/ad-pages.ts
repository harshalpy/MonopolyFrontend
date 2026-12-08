export const AD_PAGES = [
    "/",
    "/how-to-play",
    "/rules",
    "/cards",
    "/modes",
    "/coin-tables",
    "/get-the-app",
];

export const ADSENSE_SCRIPT_URL = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";

/** Set `NEXT_PUBLIC_ADSENSE_CLIENT` (e.g. `ca-pub-…`) to enable Auto ads on marketing pages. */
export const ADSENSE_CLIENT = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim();

export const isAdPage = (pathname: string) => AD_PAGES.includes(pathname);
