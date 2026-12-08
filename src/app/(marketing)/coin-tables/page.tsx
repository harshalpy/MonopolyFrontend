import { PageShell } from "@/components/page-shell";
import { pageMetadata, jsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { CoinTables } from "@/features/landing/coin-tables/coin-tables";

export const metadata = pageMetadata({
    title: "Coin tables",
    description:
        "Play Monopoly Deal–style coin tables in Deal Empire: same entry for everyone, winner takes the pot. Match 3x, 4x or 5x tables in seconds.",
    path: "/coin-tables",
});

const BREADCRUMB = breadcrumbJsonLd([
    { name: "Deal Empire", path: "/" },
    { name: "Coin tables", path: "/coin-tables" },
]);

export default function CoinTablesPage() {
    return (
        <PageShell align="top">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(BREADCRUMB)} />
            <CoinTables />
        </PageShell>
    );
}
