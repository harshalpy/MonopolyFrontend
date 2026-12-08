import Link from "next/link";

const POINTS = [
    {
        title: "Play Monopoly Deal online free",
        body: "Open Deal Empire in any browser - no download, no box required. Jump into a Monopoly Deal–style table in seconds.",
    },
    {
        title: "Multiplayer, friends, or bots",
        body: "Invite friends with a room code, fill empty seats with bots, or match online with players worldwide.",
    },
    {
        title: "Same pace as Monopoly Deal",
        body: "Draw two, up to three plays a turn: bank money, build property sets, charge rent, steal with actions, and Veto when it counts.",
    },
] as const;

export function Pitch() {
    return (
        <section aria-labelledby="pitch-title" className="border-t border-white/10 bg-background">
            <div className="site-container grid gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:py-16">
                <div className="max-w-xl">
                    <h2
                        id="pitch-title"
                        className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
                    >
                        Looking for Monopoly Deal online?
                    </h2>
                    <p className="mt-4 text-muted-foreground leading-relaxed">
                        Deal Empire is a free Monopoly Deal alternative you can play in the browser.
                        It keeps the quick property-card thrills - sets, rent, steals - with modes
                        for solo practice, private rooms, and live multiplayer. Official Monopoly
                        Deal is a Hasbro / Parker Brothers product; Deal Empire is our own game
                        built for fans who want to play Monopoly Deal–style matches online free.
                    </p>
                    <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                        New to the rules? Read{" "}
                        <Link
                            href="/how-to-play"
                            className="text-gold underline-offset-4 hover:underline"
                        >
                            how to play Monopoly Deal style
                        </Link>
                        , the full{" "}
                        <Link
                            href="/rules"
                            className="text-gold underline-offset-4 hover:underline"
                        >
                            Monopoly Deal rules
                        </Link>
                        , or browse every{" "}
                        <Link
                            href="/cards"
                            className="text-gold underline-offset-4 hover:underline"
                        >
                            Monopoly Deal style card
                        </Link>
                        .
                    </p>
                </div>
                <ul className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1 lg:gap-6">
                    {POINTS.map((point) => (
                        <li key={point.title} className="grid gap-2">
                            <h3 className="font-semibold text-foreground">{point.title}</h3>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {point.body}
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
