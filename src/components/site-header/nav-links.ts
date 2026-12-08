export const PLAY_LINKS = [
    { href: "/play", label: "Play" },
    { href: "/online", label: "Play online" },
    { href: "/daily", label: "Daily Deal" },
    { href: "/coin-tables", label: "Coin tables" },
] as const;

export const LEARN_LINKS = [
    {
        href: "/learn",
        label: "Tutorial",
        description: "Monopoly Deal tutorial - seven one-turn lessons",
    },
    {
        href: "/how-to-play",
        label: "How to play",
        description: "Monopoly Deal how to play: turns, sets, rent",
    },
    {
        href: "/rules",
        label: "Rules",
        description: "Full Monopoly Deal rules and rulebook",
    },
    {
        href: "/cards",
        label: "Cards",
        description: "Monopoly Deal style card list - every face",
    },
    {
        href: "/modes",
        label: "Modes",
        description: "Play Monopoly Deal online: bots, friends, tables",
    },
] as const;

export const APP_LINK = { href: "/get-the-app", label: "Get the app" } as const;

export type NavHref =
    | (typeof PLAY_LINKS)[number]["href"]
    | (typeof LEARN_LINKS)[number]["href"]
    | typeof APP_LINK.href;
