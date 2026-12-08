import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { LEARN_LINKS } from "@/components/site-header/nav-links";

export function Explore() {
    return (
        <section
            aria-labelledby="explore-title"
            className="border-t border-white/10 bg-[radial-gradient(ellipse_at_50%_0%,rgb(232_182_90/8%),transparent_55%)]"
        >
            <div className="site-container grid gap-8 px-5 py-14 sm:px-8 lg:py-16">
                <div className="max-w-2xl">
                    <h2
                        id="explore-title"
                        className="text-2xl font-semibold tracking-tight sm:text-3xl"
                    >
                        Monopoly Deal rules, cards, and how to play
                    </h2>
                    <p className="mt-3 text-muted-foreground leading-relaxed">
                        Learn Monopoly Deal how to play in minutes, skim the full Monopoly Deal
                        rules, browse every card, or try the free tutorial before you join a table.
                    </p>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {LEARN_LINKS.map((link) => (
                        <li key={link.href}>
                            <Link
                                href={link.href}
                                className="group flex h-full flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-gold/40 hover:bg-gold/5"
                            >
                                <span className="inline-flex items-center gap-1.5 text-base font-semibold">
                                    {link.label}
                                    <ArrowRightIcon
                                        className="size-4 text-gold transition-transform group-hover:translate-x-0.5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="text-sm leading-relaxed text-muted-foreground">
                                    {link.description}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
