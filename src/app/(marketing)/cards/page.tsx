import { PageShell } from "@/components/page-shell";
import { CardGallery } from "@/features/landing/cards/card-gallery";
import { GALLERY_CARDS } from "@/features/landing/cards/gallery-cards";
import { SITE, jsonLd, pageMetadata, absoluteUrl, breadcrumbList } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Monopoly Deal style card list",
    description:
        "Browse every Deal Empire card like a Monopoly Deal deck - properties, twin wilds, rent, action, and money - with rent tables and what each card does when you play it.",
    path: "/cards",
});

const STRUCTURED_DATA = {
    "@context": "https://schema.org",
    "@graph": [
        breadcrumbList([
            { name: "Deal Empire", path: "/" },
            { name: "Cards", path: "/cards" },
        ]),
        {
            "@type": "CollectionPage",
            "name": "Monopoly Deal style card list",
            "url": absoluteUrl("/cards"),
            "description":
                "Every Deal Empire card: properties, twin wilds, rent, action, and money - with what each card does.",
            "isPartOf": { "@type": "WebSite", "name": SITE.name, "url": SITE.url },
            "mainEntity": {
                "@type": "ItemList",
                "numberOfItems": GALLERY_CARDS.length,
                "itemListElement": GALLERY_CARDS.map((card, index) => ({
                    "@type": "ListItem",
                    "position": index + 1,
                    "name": card.name,
                    "description": card.use,
                    "url": absoluteUrl(`/cards#${card.art}`),
                })),
            },
        },
    ],
};

export default function CardsPage() {
    return (
        <PageShell align="top">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(STRUCTURED_DATA)} />
            <CardGallery />
        </PageShell>
    );
}
