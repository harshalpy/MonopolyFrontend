import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/asset-image";
import { PageHeading } from "@/features/landing/page-heading";
import { CARD_ART, type CardArt } from "@/features/landing/card-art";
import { winSentence, type RoomDefaults } from "@/features/landing/marketing-copy";
import {
    ArrowRightIcon,
    GraduationCapIcon,
    LayersIcon,
    PlayIcon,
    ShieldIcon,
    BanknoteIcon,
    ShuffleIcon,
} from "lucide-react";

const TURN = [
    {
        step: "01",
        title: "Draw",
        body: "Draw 2 cards at the start of your turn (5 if your hand is empty).",
    },
    {
        step: "02",
        title: "Play",
        body: "Make up to 3 plays: bank money, lay a property, or fire an action.",
    },
    {
        step: "03",
        title: "Hand limit",
        body: "End the turn with at most 7 cards. Discard extras into the discard pile.",
    },
] as const;

const PLAYS: { title: string; body: string; card: CardArt; pose: string }[] = [
    {
        title: "Bank it",
        body: "Slide a money card or most action cards into your bank. Banked Mynt pays rent and dues.",
        card: CARD_ART.mynt5,
        pose: "-rotate-6",
    },
    {
        title: "Lay property",
        body: "Build district sets. Twin Wilds flip either colour; Spectrum Wilds fit any unfinished set.",
        card: CARD_ART.twinWild,
        pose: "rotate-3",
    },
    {
        title: "Play an action",
        body: "Charge rent, grab a card, swap a deal, or steal a full set. Rivals may answer with Veto.",
        card: CARD_ART.citywideRent,
        pose: "-rotate-2",
    },
];

const ACTIONS: { title: string; body: string; card: CardArt }[] = [
    {
        title: "Hostile Takeover",
        body: "Take a complete set from another player. The nuclear option.",
        card: CARD_ART.hostileTakeover,
    },
    {
        title: "Quick Grab",
        body: "Steal one property that is not locked in a full set.",
        card: CARD_ART.quickGrab,
    },
    {
        title: "Veto",
        body: "Cancel an action played against you. A Veto can be Vetoed back.",
        card: CARD_ART.veto,
    },
    {
        title: "Windfall",
        body: "Draw 2 more cards - spending one of your three plays.",
        card: CARD_ART.windfall,
    },
];

const FAQ = [
    {
        q: "What are the Monopoly Deal rules in Deal Empire?",
        a: "Same core loop as Monopoly Deal–style play: draw, make up to three plays, bank money, build property sets, charge rent, and race to the win goal. Deal Empire uses its own card names (Mynt, districts, Felix).",
    },
    {
        q: "How do you win?",
        a: "Be first to finish the room’s win goal - usually enough full property sets plus banked Mynt at the same time.",
    },
    {
        q: "How do payments work?",
        a: "Always spend bank money first. Properties only after the bank can't cover the bill. Spectrum Wilds have no money value. If you have nothing left, you owe nothing.",
    },
    {
        q: "Can I play Monopoly Deal rules online free?",
        a: "Yes. Deal Empire is free in the browser: tutorial, bots, private friend rooms, and online tables - no download.",
    },
] as const;

export function Rules({ defaults }: { defaults: RoomDefaults }) {
    return (
        <article className="flex flex-col gap-14 tall:gap-20">
            <Hero defaults={defaults} />
            <TurnFlow />
            <PlayKinds />
            <KeyActions />
            <PayAndWin defaults={defaults} />
            <Faq />
            <FooterCta />
        </article>
    );
}

function Hero({ defaults }: { defaults: RoomDefaults }) {
    return (
        <section aria-labelledby="rules-title" className="relative isolate">
            <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
                <div>
                    <PageHeading
                        id="rules-title"
                        eyebrow="Rules"
                        title="Monopoly Deal rules, online."
                        description={`Deal Empire is a free Monopoly Deal–style property card game. Draw two, make three plays, charge rent, and steal the deal. ${winSentence(defaults)}`}
                    />
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button size="lg" className="rounded-xl" asChild>
                            <Link href="/play">
                                <PlayIcon data-icon="inline-start" />
                                Play free
                            </Link>
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="rounded-xl border-gold/40"
                            asChild
                        >
                            <Link href="/learn">
                                <GraduationCapIcon data-icon="inline-start" />
                                Tutorial
                            </Link>
                        </Button>
                    </div>
                    <p className="mt-4 text-sm text-muted-foreground">
                        Prefer the short version?{" "}
                        <Link
                            href="/how-to-play"
                            className="text-gold underline-offset-4 hover:underline"
                        >
                            How to play in three steps
                        </Link>
                        .
                    </p>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl ring-1 ring-white/10">
                    <AssetImage
                        src="/illustrations/rules-hero.jpg"
                        alt="Deal Empire table with property cards, Mynt chips, and Felix the fox"
                        fill
                        priority
                        sizes="(min-width: 1024px) 42vw, 100vw"
                        className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/80 via-transparent to-transparent"
                    />
                </div>
            </div>
        </section>
    );
}

function TurnFlow() {
    return (
        <section aria-labelledby="turn-title" className="relative isolate overflow-hidden">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_20%_0%,rgb(79_174_138/14%),transparent_55%),radial-gradient(ellipse_at_90%_80%,rgb(232_182_90/12%),transparent_50%)] ring-1 ring-white/8"
            />
            <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center tall:p-10">
                <div>
                    <p className="text-xs font-semibold tracking-[0.24em] text-gold uppercase">
                        Your turn
                    </p>
                    <h2
                        id="turn-title"
                        className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
                    >
                        Draw. Play three. Keep seven.
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                        The Monopoly Deal–style turn rhythm, unchanged: start by drawing, spend up
                        to three plays, then trim your hand.
                    </p>
                    <ol className="mt-6 grid gap-4">
                        {TURN.map((item) => (
                            <li key={item.step} className="flex gap-4">
                                <span className="font-mono text-sm font-semibold tracking-wider text-gold">
                                    {item.step}
                                </span>
                                <div>
                                    <h3 className="font-semibold">{item.title}</h3>
                                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                        {item.body}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
                <TurnStages />
            </div>
        </section>
    );
}

const DRAW_CARDS = [CARD_ART.windfall, CARD_ART.fernHill] as const;
const PLAY_CARDS = [CARD_ART.mynt5, CARD_ART.twinWild, CARD_ART.citywideRent] as const;
const HAND_CARDS = [
    CARD_ART.fernHill,
    CARD_ART.twinWild,
    CARD_ART.mynt5,
    CARD_ART.veto,
    CARD_ART.citywideRent,
    CARD_ART.hostileTakeover,
    CARD_ART.quickGrab,
] as const;

function TurnStages() {
    return (
        <div
            aria-hidden="true"
            className="relative overflow-hidden rounded-2xl ring-1 ring-white/10"
        >
            <AssetImage
                src="/illustrations/table-felt.webp"
                alt=""
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_20%,rgb(0_0_0/55%))]" />
            <div className="relative grid gap-px bg-gold/25 sm:grid-cols-3">
                <TurnStage label="Draw 2">
                    <div className="relative flex h-32 items-end justify-center sm:h-40">
                        <span className="absolute bottom-1 left-1/2 h-20 w-14 -translate-x-[65%] -rotate-10 rounded-md bg-[#1a120c] ring-1 ring-gold/35 sm:h-24 sm:w-16" />
                        <span className="absolute bottom-2 left-1/2 h-20 w-14 -translate-x-[35%] -rotate-4 rounded-md bg-[#241810] ring-1 ring-gold/40 sm:h-24 sm:w-16" />
                        {DRAW_CARDS.map((card, i) => (
                            <Image
                                key={card.src}
                                src={card.src}
                                alt=""
                                width={card.width}
                                height={card.height}
                                unoptimized
                                className={`relative h-24 w-auto drop-shadow-[0_12px_16px_rgb(0_0_0/55%)] sm:h-28 ${
                                    i === 0
                                        ? "z-10 translate-x-1 -rotate-6"
                                        : "z-20 -ml-6 translate-y-0.5 rotate-8"
                                }`}
                            />
                        ))}
                    </div>
                </TurnStage>
                <TurnStage label="Play 3">
                    <div className="flex h-32 items-end justify-center gap-0.5 sm:h-40 sm:gap-1">
                        {PLAY_CARDS.map((card, i) => (
                            <div
                                key={card.src}
                                className="flex min-w-0 flex-col items-center gap-1"
                            >
                                <Image
                                    src={card.src}
                                    alt=""
                                    width={card.width}
                                    height={card.height}
                                    unoptimized
                                    className={`h-20 w-auto drop-shadow-[0_10px_14px_rgb(0_0_0/50%)] sm:h-24 ${
                                        i === 1 ? "-translate-y-0.5" : ""
                                    }`}
                                />
                                <span className="h-1 w-6 rounded-full bg-gold/50 sm:w-8" />
                            </div>
                        ))}
                    </div>
                </TurnStage>
                <TurnStage label="Max 7">
                    <div className="relative mx-auto h-32 w-[8.25rem] sm:h-40 sm:w-[10.25rem]">
                        {HAND_CARDS.map((card, i) => {
                            const offset = i - 3;
                            return (
                                <Image
                                    key={`${card.src}-${i}`}
                                    src={card.src}
                                    alt=""
                                    width={card.width}
                                    height={card.height}
                                    unoptimized
                                    className="absolute bottom-0 left-1/2 h-[5.5rem] w-auto drop-shadow-[0_8px_12px_rgb(0_0_0/50%)] sm:h-24"
                                    style={{
                                        transform: `translateX(calc(-50% + ${offset * 15}px)) rotate(${offset * 2.5}deg)`,
                                        transformOrigin: "50% 100%",
                                        zIndex: i,
                                    }}
                                />
                            );
                        })}
                    </div>
                </TurnStage>
            </div>
        </div>
    );
}

function TurnStage({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="relative overflow-hidden bg-black/35 px-2.5 pt-8 pb-3 backdrop-blur-[2px] sm:px-3 sm:pt-9 sm:pb-4">
            <p className="absolute top-2.5 left-2.5 text-[10px] font-semibold tracking-[0.18em] text-gold uppercase sm:left-3">
                {label}
            </p>
            {children}
        </div>
    );
}

function PlayKinds() {
    return (
        <section aria-labelledby="plays-title">
            <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.24em] text-gold uppercase">
                    Three kinds of play
                </p>
                <h2
                    id="plays-title"
                    className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                    Bank, build, or strike.
                </h2>
            </div>
            <ul className="mt-8 grid gap-8 md:grid-cols-3">
                {PLAYS.map((play) => (
                    <li
                        key={play.title}
                        className="group grid justify-items-center gap-4 text-center"
                    >
                        <div className="grid h-52 w-full place-items-center rounded-2xl bg-[radial-gradient(circle_at_50%_40%,rgb(232_182_90/16%),transparent_65%)] ring-1 ring-white/8 transition-colors group-hover:ring-gold/35">
                            <Image
                                src={play.card.src}
                                alt={play.card.alt}
                                width={play.card.width}
                                height={play.card.height}
                                unoptimized
                                className={`h-44 w-auto drop-shadow-[0_20px_28px_rgb(0_0_0/55%)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-0 ${play.pose}`}
                            />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">{play.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {play.body}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function KeyActions() {
    return (
        <section aria-labelledby="actions-title">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                    <p className="text-xs font-semibold tracking-[0.24em] text-gold uppercase">
                        Signature cards
                    </p>
                    <h2
                        id="actions-title"
                        className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
                    >
                        Steal, cancel, surge.
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                        Action cards spend one play. Browse every face on the{" "}
                        <Link
                            href="/cards"
                            className="text-gold underline-offset-4 hover:underline"
                        >
                            cards
                        </Link>{" "}
                        page.
                    </p>
                </div>
                <Button variant="outline" className="rounded-xl border-gold/40" asChild>
                    <Link href="/cards">
                        <LayersIcon data-icon="inline-start" />
                        Full deck
                        <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                </Button>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {ACTIONS.map((action) => (
                    <li
                        key={action.title}
                        className="group flex flex-col overflow-hidden rounded-2xl ring-1 ring-white/10 transition-all hover:-translate-y-1 hover:ring-gold/40"
                    >
                        <div className="grid h-44 place-items-center bg-[radial-gradient(circle_at_50%_35%,rgb(79_174_138/18%),transparent_60%)]">
                            <Image
                                src={action.card.src}
                                alt={action.card.alt}
                                width={action.card.width}
                                height={action.card.height}
                                unoptimized
                                className="h-36 w-auto -rotate-3 drop-shadow-[0_16px_20px_rgb(0_0_0/50%)] transition-transform duration-300 group-hover:rotate-0 group-hover:scale-105"
                            />
                        </div>
                        <div className="flex flex-1 flex-col gap-1.5 px-4 py-4">
                            <h3 className="font-semibold">{action.title}</h3>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {action.body}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function PayAndWin({ defaults }: { defaults: RoomDefaults }) {
    return (
        <section aria-labelledby="pay-title" className="grid gap-6 md:grid-cols-2 md:gap-8">
            <div className="rounded-2xl bg-[linear-gradient(160deg,rgb(232_182_90/10%),transparent_55%)] p-6 ring-1 ring-white/10 tall:p-8">
                <BanknoteIcon className="size-6 text-gold" aria-hidden="true" />
                <h2 id="pay-title" className="mt-4 text-xl font-semibold">
                    Paying rent and dues
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Always spend bank money first. Properties are only an option after the bank
                    can&apos;t cover the bill. Storefront and Skyscraper boost rent on complete
                    upgradable districts. When the draw pile runs out, the discard pile is shuffled
                    back in.
                </p>
            </div>
            <div className="rounded-2xl bg-[linear-gradient(160deg,rgb(79_174_138/12%),transparent_55%)] p-6 ring-1 ring-white/10 tall:p-8">
                <ShieldIcon className="size-6 text-emerald" aria-hidden="true" />
                <h2 className="mt-4 text-xl font-semibold">Winning the table</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {winSentence(defaults)} Rooms can change the goal. Hostile Takeover, Quick Grab,
                    and Swap Meet swing sets fast - keep a Veto ready.
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
                    <ShuffleIcon className="size-4 text-gold" aria-hidden="true" />
                    2–6 players · bots, friends, or online
                </p>
            </div>
        </section>
    );
}

function Faq() {
    return (
        <section aria-labelledby="faq-title">
            <h2 id="faq-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Monopoly Deal rules FAQ
            </h2>
            <dl className="mt-6 grid gap-5 md:grid-cols-2">
                {FAQ.map((item) => (
                    <div
                        key={item.q}
                        className="rounded-2xl px-5 py-5 ring-1 ring-white/10 tall:px-6"
                    >
                        <dt className="font-semibold text-balance">{item.q}</dt>
                        <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            {item.a}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

function FooterCta() {
    return (
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-[radial-gradient(ellipse_at_10%_0%,rgb(232_182_90/16%),transparent_50%)] px-6 py-6 ring-1 ring-gold/25 tall:px-8 tall:py-8">
            <div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Ready to deal?</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Jump into a free table, or learn every card with Felix first.
                </p>
            </div>
            <div className="flex flex-wrap gap-3">
                <Button size="lg" className="rounded-xl" asChild>
                    <Link href="/play">Play free</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-xl border-gold/40" asChild>
                    <Link href="/learn">Start tutorial</Link>
                </Button>
            </div>
        </section>
    );
}
