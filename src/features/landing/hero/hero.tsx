import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CoinTables } from "@/schemas/game";
import { HeroHighlights } from "./hero-highlights";
import { AssetImage } from "@/components/asset-image";
import { CARD_ART } from "@/features/landing/card-art";
import {
    sampleWin,
    listText,
    winHeadline,
    coinFormatLabels,
    type RoomDefaults,
} from "@/features/landing/marketing-copy";

const FAN = [CARD_ART.twinWild, CARD_ART.veto, CARD_ART.mynt5];
const FAN_POSE = [
    "-rotate-[14deg] translate-y-2",
    "-ml-16 -rotate-3 -translate-y-2",
    "-ml-16 rotate-[9deg]",
];

type HeroProps = { defaults: RoomDefaults; coinTables: CoinTables | null };

export function Hero({ defaults, coinTables }: HeroProps) {
    const formats = coinFormatLabels(coinTables);
    return (
        <section
            aria-labelledby="hero-title"
            className="relative isolate flex flex-1 items-center overflow-hidden"
        >
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_20%,rgb(232_182_90/16%),transparent_55%),radial-gradient(ellipse_at_10%_80%,rgb(79_174_138/12%),transparent_50%)]"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/4%)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/4%)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black,transparent_75%)] bg-size-[56px_56px]"
            />
            <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-b from-transparent to-background"
            />
            <div className="site-container grid items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:py-16 2xl:gap-20">
                <div>
                    {formats.length > 0 ? (
                        <Badge variant="outline" className="gap-2 rounded-full px-3 py-1 text-xs">
                            <span className="size-1.5 rounded-full bg-gold" />
                            Coin tables are live: {listText(formats)}
                        </Badge>
                    ) : null}
                    <h1
                        id="hero-title"
                        className="mt-6 text-4xl leading-[1.04] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl 2xl:text-7xl"
                    >
                        Build your empire.{" "}
                        <span className="block bg-linear-to-r from-gold via-[#f3d79b] to-coral bg-clip-text text-transparent">
                            {winHeadline(defaults)}
                        </span>
                    </h1>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground 2xl:max-w-2xl 2xl:text-xl">
                        Play Monopoly Deal online free in your browser. Deal Empire is a fast
                        Monopoly Deal–style card game - collect districts, charge rent, and steal
                        the deal from friends, bots, or players online. No download.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Button size="lg" asChild className="h-11 px-5 text-base">
                            <Link href="/play">
                                Play free
                                <ArrowRightIcon data-icon="inline-end" />
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" asChild className="h-11 px-5 text-base">
                            <Link href="/how-to-play">How to play</Link>
                        </Button>
                    </div>
                    <HeroHighlights defaults={defaults} />
                </div>
                <HeroArt win={sampleWin(coinTables)} />
            </div>
        </section>
    );
}

function HeroArt({ win }: { win: ReturnType<typeof sampleWin> }) {
    return (
        <div className="relative pb-16 pl-6 sm:pl-16">
            <div
                className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gold/10 blur-3xl"
                aria-hidden="true"
            />
            <div className="overflow-hidden rounded-3xl border shadow-2xl shadow-black/50 lg:rotate-1">
                <AssetImage
                    src="/illustrations/hero-felix-night.jpg"
                    alt="Felix the fox in an emerald suit holding a hand of cards above the Deal Empire city at night"
                    width={1152}
                    height={864}
                    sizes="(max-width: 1023px) 100vw, (max-width: 1535px) 600px, 760px"
                    priority
                    fetchPriority="high"
                    className="block h-auto w-full"
                />
            </div>
            <div className="absolute bottom-0 left-10 flex items-end sm:left-14" aria-hidden="true">
                {FAN.map((card, index) => (
                    <Image
                        key={card.src}
                        src={card.src}
                        alt=""
                        width={card.width}
                        height={card.height}
                        unoptimized
                        className={`h-auto w-24 origin-bottom drop-shadow-[0_14px_18px_rgb(0_0_0/55%)] sm:w-30 ${FAN_POSE[index]}`}
                    />
                ))}
            </div>
            {win ? (
                <div className="absolute top-5 left-0 flex animate-float items-center gap-3 rounded-2xl border bg-card/90 py-2.5 pr-4 pl-2.5 shadow-xl backdrop-blur sm:left-4">
                    <AssetImage
                        src="/brand/coin.png"
                        alt=""
                        width={36}
                        height={36}
                        className="rounded-full"
                    />
                    <p className="grid leading-tight">
                        <strong className="text-success">
                            +{win.coins.toLocaleString("en")} Coins
                        </strong>
                        <span className="text-xs text-muted-foreground">{win.label}</span>
                    </p>
                </div>
            ) : null}
        </div>
    );
}
