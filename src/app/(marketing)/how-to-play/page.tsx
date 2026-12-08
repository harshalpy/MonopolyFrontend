import { getRoomDefaults } from "@/services/game";
import { PageShell } from "@/components/page-shell";
import { HowToPlay } from "@/features/landing/how-to-play/how-to-play";
import { SITE, jsonLd, pageMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "How to play Monopoly Deal style",
    description:
        "Learn how to play Deal Empire, the free Monopoly Deal–style card game: draw two, make up to three plays, charge rent, bank money, and win by completing property sets. Rules in three minutes.",
    path: "/how-to-play",
});

const FAQ = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
        {
            "@type": "Question",
            "name": "Is Deal Empire like Monopoly Deal?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes. Deal Empire is a free online Monopoly Deal–style property card game: collect district sets, charge rent, play action cards, and race to the win goal against friends, bots, or online players.",
            },
        },
        {
            "@type": "Question",
            "name": "Can I play Monopoly Deal online for free?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": `Play Deal Empire free in your browser at ${SITE.url}/play - no download. Start solo vs bots, invite friends to a private room, or join an online table.`,
            },
        },
        {
            "@type": "Question",
            "name": "How do you win Deal Empire?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Be the first to complete the room’s win goal, usually by finishing property sets (and any cash target the room uses). Draw two cards each turn and make up to three plays.",
            },
        },
        {
            "@type": "Question",
            "name": "How many players can play?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Deal Empire supports 2 to 6 players per table, including bots, private friend rooms, online matchmaking, and 2v2 team modes.",
            },
        },
    ],
};

const BREADCRUMB = breadcrumbJsonLd([
    { name: "Deal Empire", path: "/" },
    { name: "How to play", path: "/how-to-play" },
]);

export default async function HowToPlayPage() {
    return (
        <PageShell>
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(FAQ)} />
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(BREADCRUMB)} />
            <HowToPlay defaults={await getRoomDefaults()} />
        </PageShell>
    );
}
