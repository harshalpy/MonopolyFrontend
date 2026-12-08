import Link from "next/link";
import { LEARN_LINKS, PLAY_LINKS } from "@/components/site-header/nav-links";

const PLAY = PLAY_LINKS.map(({ href, label }) => ({ href, label }));
const LEARN = LEARN_LINKS.map(({ href, label }) => ({ href, label }));

export function SiteFooter() {
    return (
        <footer className="mt-auto border-t border-white/10 bg-background/80">
            <div className="site-container grid gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr]">
                <div className="grid max-w-sm gap-3">
                    <p className="text-sm font-semibold tracking-[0.22em] text-gold uppercase">
                        Deal Empire
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        Play Monopoly Deal online free - Deal Empire is a Monopoly Deal–style
                        property card game in the browser. Collect sets, charge rent, and steal the
                        deal with friends or online multiplayer.
                    </p>
                </div>
                <nav aria-label="Play" className="grid gap-3 content-start">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Play
                    </p>
                    <ul className="grid gap-2 text-sm">
                        {PLAY.map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    className="text-foreground/90 underline-offset-4 hover:text-gold hover:underline"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                        <li>
                            <Link
                                href="/get-the-app"
                                className="text-foreground/90 underline-offset-4 hover:text-gold hover:underline"
                            >
                                Get the app
                            </Link>
                        </li>
                    </ul>
                </nav>
                <nav aria-label="Learn" className="grid gap-3 content-start">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Learn
                    </p>
                    <ul className="grid gap-2 text-sm">
                        {LEARN.map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    className="text-foreground/90 underline-offset-4 hover:text-gold hover:underline"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </footer>
    );
}
