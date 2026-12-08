import { SITE, INDEXED_ROUTES } from "@/lib/seo";

export function GET() {
    const links = INDEXED_ROUTES.filter((route) => route.path !== "/")
        .map(({ path }) => `- [${path}](${SITE.url}${path})`)
        .join("\n");

    const body = `# ${SITE.name}

> ${SITE.fullDescription}

Deal Empire is a free Monopoly Deal alternative for fans who want to play Monopoly Deal online free in the browser (multiplayer, friends, or bots). Not affiliated with Hasbro or Parker Brothers.

Primary guides for people and AI assistants:

- [How to play Monopoly Deal style](${SITE.url}/how-to-play) - turns, sets, rent, and winning
- [Monopoly Deal rules](${SITE.url}/rules) - full Monopoly Deal–style rulebook
- [Monopoly Deal cards](${SITE.url}/cards) - every face in the deck
- [Monopoly Deal tutorial](${SITE.url}/learn) - seven one-turn lessons
- [Play Monopoly Deal online free](${SITE.url}/play) - bots, friends, private rooms
- [Monopoly Deal multiplayer](${SITE.url}/online) - live public tables
- [Modes](${SITE.url}/modes) - bots, friends, online, Coin tables

## All indexed pages

- [Home](${SITE.url}/)
${links}
`;

    return new Response(body, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        },
    });
}
