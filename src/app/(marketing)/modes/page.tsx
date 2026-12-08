import { PageShell } from "@/components/page-shell";
import { Modes } from "@/features/landing/modes/modes";
import { getCoinTables } from "@/services/coin-tables";
import { pageMetadata, jsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Monopoly Deal online game modes",
    description:
        "Play this Monopoly Deal–style game your way: tutorial, solo vs bots, free rooms with friends, 2v2 teams, online matchmaking, and Coin tables at 3x, 4x and 5x.",
    path: "/modes",
});

const BREADCRUMB = breadcrumbJsonLd([
    { name: "Deal Empire", path: "/" },
    { name: "Modes", path: "/modes" },
]);

export default async function ModesPage() {
    return (
        <PageShell align="top">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(BREADCRUMB)} />
            <Modes coinTables={await getCoinTables()} />
        </PageShell>
    );
}
