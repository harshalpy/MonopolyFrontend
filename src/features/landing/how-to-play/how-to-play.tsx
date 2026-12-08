import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { GraduationCapIcon } from "lucide-react";
import { CARD_ART } from "@/features/landing/card-art";
import { PageHeading } from "@/features/landing/page-heading";
import { winSentence, type RoomDefaults } from "@/features/landing/marketing-copy";
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from "@/components/ui/card";

const stepsWith = (defaults: RoomDefaults) => [
    {
        title: "Collect",
        body: "Lay properties to build district sets. Wild cards fit either of their two colours.",
        card: CARD_ART.fernHill,
    },
    {
        title: "Charge",
        body: "Play rent and action cards to make rivals pay from their bank, or their properties.",
        card: CARD_ART.citywideRent,
    },
    {
        title: "Take over",
        body: `Steal a full set, swap a deal, or Veto theirs. ${winSentence(defaults)}`,
        card: CARD_ART.hostileTakeover,
    },
];

export function HowToPlay({ defaults }: { defaults: RoomDefaults }) {
    return (
        <section aria-labelledby="how-title">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
                <PageHeading
                    id="how-title"
                    eyebrow="How to play"
                    title="Monopoly Deal–style rules. Three plays a turn."
                    description="Deal Empire is a free online Monopoly Deal–style property card game: draw, bank, lay sets, charge rent, and steal - first to finish the win goal takes the table."
                />
                <TutorialCta />
            </div>
            <ol className="mt-6 grid gap-5 md:grid-cols-3 tall:mt-10">
                {stepsWith(defaults).map((step, index) => (
                    <li key={step.title}>
                        <Card className="group h-full gap-0 pt-0 transition-all hover:-translate-y-1 hover:ring-gold/40">
                            <div className="grid h-48 place-items-center bg-[radial-gradient(circle_at_50%_40%,rgb(232_182_90/18%),transparent_65%)] tall:h-64 2xl:h-72">
                                <Image
                                    src={step.card.src}
                                    alt={step.card.alt}
                                    width={step.card.width}
                                    height={step.card.height}
                                    unoptimized
                                    className="h-40 w-auto -rotate-3 drop-shadow-[0_18px_22px_rgb(0_0_0/55%)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-0 tall:h-52 2xl:h-60"
                                />
                            </div>
                            <CardHeader className="pt-2">
                                <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                                    Step {index + 1}
                                </p>
                                <CardTitle className="text-xl font-semibold">
                                    <h2>{step.title}</h2>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-2 pb-2">
                                <CardDescription className="text-base leading-relaxed">
                                    {step.body}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function TutorialCta() {
    return (
        <div className="grid max-w-xs gap-2">
            <Button
                size="lg"
                variant="outline"
                className="h-11 w-fit rounded-xl border-gold/40"
                asChild
            >
                <Link href="/learn">
                    <GraduationCapIcon data-icon="inline-start" /> Try the tutorial
                </Link>
            </Button>
            <p className="text-sm text-muted-foreground">
                Seven one-turn lessons on a real table, about five minutes in all. Full reference:{" "}
                <Link href="/rules" className="text-gold underline-offset-4 hover:underline">
                    Rules
                </Link>
                .
            </p>
        </div>
    );
}
