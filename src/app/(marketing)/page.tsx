import type { Metadata } from "next";
import { getRoomDefaults } from "@/services/game";
import { Hero } from "@/features/landing/hero/hero";
import { Pitch } from "@/features/landing/hero/pitch";
import { getCoinTables } from "@/services/coin-tables";
import { Explore } from "@/features/landing/hero/explore";
import { SITE, jsonLd, HOME_TITLE, shareMetadata, absoluteAsset, absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
    title: { absolute: HOME_TITLE },
    description: SITE.description,
    alternates: { canonical: "/" },
    ...shareMetadata({ title: HOME_TITLE, description: SITE.fullDescription, path: "/" }),
};

const STRUCTURED_DATA = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            "@id": `${SITE.url}/#website`,
            "url": SITE.url,
            "name": SITE.name,
            "alternateName": [
                "Deal Empire card game",
                "Play Monopoly Deal online free",
                "Monopoly Deal online alternative",
                "Free Monopoly Deal style game",
            ],
            "description": SITE.fullDescription,
            "inLanguage": "en",
            "publisher": { "@id": `${SITE.url}/#organization` },
        },
        {
            "@type": "Organization",
            "@id": `${SITE.url}/#organization`,
            "name": SITE.name,
            "url": SITE.url,
            "logo": absoluteAsset("/brand/logo-mark.png"),
        },
        {
            "@type": "VideoGame",
            "@id": `${SITE.url}/#game`,
            "name": SITE.name,
            "alternateName": [
                "Deal Empire",
                "Play Monopoly Deal online free",
                "Monopoly Deal style card game",
                "Online Monopoly Deal alternative",
                "Free Monopoly Deal multiplayer",
            ],
            "url": SITE.url,
            "description": SITE.fullDescription,
            "image": absoluteUrl(SITE.image.url),
            "genre": ["Card game", "Strategy", "Board game", "Property trading"],
            "keywords": SITE.keywords.join(", "),
            "gamePlatform": ["Web browser", "iOS", "Android"],
            "applicationCategory": "GameApplication",
            "operatingSystem": "Web, iOS, Android",
            "playMode": ["SinglePlayer", "MultiPlayer"],
            "numberOfPlayers": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 6 },
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
            "publisher": { "@id": `${SITE.url}/#organization` },
        },
    ],
};

export default async function HomePage() {
    const [defaults, coinTables] = await Promise.all([getRoomDefaults(), getCoinTables()]);
    return (
        <main className="flex flex-1 flex-col overflow-x-clip">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(STRUCTURED_DATA)} />
            <Hero defaults={defaults} coinTables={coinTables} />
            <Pitch />
            <Explore />
        </main>
    );
}
