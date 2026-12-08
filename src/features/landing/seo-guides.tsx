import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";

const LESSONS = [
    {
        title: "Bank Mynt",
        body: "Slide money and most action cards into your bank so you can pay rent and dues without giving up properties.",
    },
    {
        title: "Build district sets",
        body: "Lay matching properties and twin wilds to complete colour sets. Full sets lock in and count toward the win goal.",
    },
    {
        title: "Charge rent",
        body: "Play rent cards against a colour you own. Rivals pay from their bank first, then with properties if they must.",
    },
    {
        title: "Upgrade the bank",
        body: "Storefront and Skyscraper boost rent on a completed set so one rent play can empty a rival’s hand.",
    },
    {
        title: "Steal and swap",
        body: "Quick Grab, Swap Meet, and Hostile Takeover move properties across the table — including full sets.",
    },
    {
        title: "Veto",
        body: "Cancel an action played against you. Timing a Veto is often the difference between surviving and folding.",
    },
    {
        title: "How to win",
        body: "Race to the room’s win goal — usually completed sets and banked Mynt — before anyone else does.",
    },
] as const;

type GuideLink = { href: Route; label: string };

function GuidePanel({
    id,
    title,
    children,
    links,
    className = "",
}: {
    id: string;
    title: string;
    children: ReactNode;
    links: GuideLink[];
    className?: string;
}) {
    return (
        <section aria-labelledby={id} className={className}>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
                <h2 id={id} className="text-xl font-semibold tracking-tight sm:text-2xl">
                    {title}
                </h2>
                <div className="mt-4 grid gap-3 text-base leading-relaxed text-foreground/80">
                    {children}
                </div>
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-sm">
                    {links.map((link) => (
                        <li key={link.href}>
                            <Link
                                href={link.href}
                                className="font-medium text-gold underline-offset-4 hover:underline"
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

export function TutorialGuide() {
    return (
        <section
            aria-labelledby="tutorial-guide-title"
            className="border-t border-white/10 bg-background"
        >
            <div className="site-container grid max-w-3xl gap-6 px-5 py-12 sm:px-8">
                <GuidePanel
                    id="tutorial-guide-title"
                    title="What the tutorial covers"
                    links={[
                        { href: "/play", label: "Play free" },
                        { href: "/how-to-play", label: "How to play" },
                        { href: "/rules", label: "Full rules" },
                    ]}
                >
                    <p>
                        Seven one-turn lessons against Ava on a real Monopoly Deal–style table. Each
                        takes under a minute and teaches one move you’ll use every match: banking,
                        building sets, charging rent, upgrades, stealing, Veto, and how to win.
                    </p>
                </GuidePanel>
                <ol className="grid gap-3 px-1">
                    {LESSONS.map((lesson, index) => (
                        <li key={lesson.title} className="grid gap-1">
                            <h3 className="font-semibold">
                                <span className="text-gold">{index + 1}.</span> {lesson.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {lesson.body}
                            </p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

export function DailyGuide() {
    return (
        <section
            aria-labelledby="daily-guide-title"
            className="border-t border-white/10 bg-background"
        >
            <div className="site-container max-w-3xl px-5 py-10 sm:px-8 lg:py-12">
                <GuidePanel
                    id="daily-guide-title"
                    title="How Daily Deal works"
                    links={[
                        { href: "/learn", label: "Tutorial" },
                        { href: "/cards", label: "Card list" },
                        { href: "/play", label: "Play free" },
                    ]}
                >
                    <p>
                        Everyone gets the same Monopoly Deal–style puzzle today — identical hand,
                        properties, and bank. Find a winning line in one turn; fewer attempts means
                        a better score. Keep a streak and share your result.
                    </p>
                    <p>
                        It’s quick practice for real tables: bank Mynt, lay sets, fire rent and
                        action cards, and time your Veto. Sign in so your streak saves on every
                        device.
                    </p>
                </GuidePanel>
            </div>
        </section>
    );
}

export function CoinTablesGuide() {
    return (
        <GuidePanel
            id="coin-guide-title"
            title="Stakes and rules"
            className="mt-12 max-w-3xl"
            links={[
                { href: "/play", label: "Friends & bots" },
                { href: "/online", label: "Play online" },
                { href: "/daily", label: "Daily Deal" },
                { href: "/modes", label: "All modes" },
            ]}
        >
            <p>
                Coin tables are Deal Empire’s stakes mode for Monopoly Deal–style multiplayer.
                Everyone pays the same Coin entry — bronze, silver, gold, or diamond — with no house
                fee. The winner collects the whole pot. Pick a table size (3×, 4×, or 5×) and a
                tier; matchmaking seats you with players on the same setup. Some formats offer Teams
                2v2.
            </p>
            <p>
                On the felt it’s the same game you play free: draw two, up to three plays a turn,
                bank Mynt, complete sets, charge rent, and steal with actions. Prefer zero risk? Use
                the links below for free rooms, online matchmaking, or a daily puzzle.
            </p>
        </GuidePanel>
    );
}
