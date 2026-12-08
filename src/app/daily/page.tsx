import { getCatalogue } from "@/services/game";
import { DailyHub } from "@/features/puzzles/daily-hub";
import { DailyGuide } from "@/features/landing/seo-guides";
import { PageHeading } from "@/features/landing/page-heading";
import { AccountGate } from "@/features/puzzles/account-gate";
import { pageMetadata, jsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { PuzzlesOffline } from "@/features/puzzles/puzzles-offline";
import { CatalogueProvider } from "@/features/game/catalogue-context";

export const metadata = pageMetadata({
    title: "Daily Deal puzzle",
    description:
        "A free Monopoly Deal–style daily puzzle in Deal Empire. Same table for everyone — find the winning turn, keep your streak, and share your result.",
    path: "/daily",
});

const INTRO = (
    <PageHeading
        id="daily-title"
        eyebrow="Daily Deal"
        title="One turn. One win."
        description="Everyone gets the same table today. Find the winning line in as few attempts as you can."
    />
);

const BREADCRUMB = breadcrumbJsonLd([
    { name: "Deal Empire", path: "/" },
    { name: "Daily Deal", path: "/daily" },
]);

export default async function DailyPage() {
    const catalogue = await getCatalogue();
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(BREADCRUMB)} />
            {!catalogue ? (
                <PuzzlesOffline intro={INTRO} what="Today's Daily Deal" />
            ) : (
                <CatalogueProvider catalogue={catalogue}>
                    <AccountGate next="/daily" intro={INTRO}>
                        <DailyHub intro={INTRO} />
                    </AccountGate>
                </CatalogueProvider>
            )}
            <DailyGuide />
        </>
    );
}
