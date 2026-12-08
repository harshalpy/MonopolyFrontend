import { getRoomDefaults } from "@/services/game";
import { PageShell } from "@/components/page-shell";
import { Rules } from "@/features/landing/rules/rules";
import { SITE, jsonLd, pageMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Monopoly Deal rules and how to play",
    description:
        "Monopoly Deal rules and more - the full Deal Empire rulebook: draw two, three plays a turn, bank Mynt, build district sets, charge rent, Veto, Hostile Takeover, and how to win online free.",
    path: "/rules",
});

const structured = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebPage",
            "name": "Monopoly Deal rules and how to play",
            "url": `${SITE.url}/rules`,
            "description":
                "Full Monopoly Deal style rules for Deal Empire: turns, bank, properties, rent, actions, and winning.",
            "isPartOf": { "@type": "WebSite", "name": SITE.name, "url": SITE.url },
        },
        {
            "@type": "HowTo",
            "name": "How to play Deal Empire (Monopoly Deal rules)",
            "description":
                "Play a Monopoly Deal–style turn: draw cards, make up to three plays, and race to complete the win goal.",
            "step": [
                {
                    "@type": "HowToStep",
                    "name": "Draw",
                    "text": "Draw 2 cards at the start of your turn, or 5 if your hand is empty.",
                },
                {
                    "@type": "HowToStep",
                    "name": "Play",
                    "text": "Make up to 3 plays: bank money, lay a property, or play an action card.",
                },
                {
                    "@type": "HowToStep",
                    "name": "Hand limit",
                    "text": "End your turn with at most 7 cards in hand.",
                },
                {
                    "@type": "HowToStep",
                    "name": "Win",
                    "text": "Be first to finish the room’s win goal - full property sets and banked Mynt.",
                },
            ],
        },
        {
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": "What are the Monopoly Deal rules in Deal Empire?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Deal Empire follows Monopoly Deal–style rules: draw, make up to three plays, bank money, build property sets, charge rent, and race to the win goal. Card names are Deal Empire’s own (Mynt, districts, Felix).",
                    },
                },
                {
                    "@type": "Question",
                    "name": "How do you win Deal Empire?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Be the first to complete the room’s win goal, usually by finishing property sets and holding enough banked Mynt at the same time.",
                    },
                },
                {
                    "@type": "Question",
                    "name": "Can I play Monopoly Deal rules online for free?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": `Yes. Play Deal Empire free in your browser at ${SITE.url}/play - tutorial, bots, private rooms, and online tables, no download.`,
                    },
                },
                {
                    "@type": "Question",
                    "name": "How do payments work?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Always spend bank money first. Properties only after the bank can't cover the bill. Spectrum Wilds have no money value. A player with nothing left pays nothing.",
                    },
                },
            ],
        },
    ],
};

const BREADCRUMB = breadcrumbJsonLd([
    { name: "Deal Empire", path: "/" },
    { name: "Rules", path: "/rules" },
]);

export default async function RulesPage() {
    return (
        <PageShell align="top">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(BREADCRUMB)} />
            <Rules defaults={await getRoomDefaults()} />
        </PageShell>
    );
}
