import { getCatalogue } from "@/services/game";
import { getLessons } from "@/services/puzzles";
import { LearnHub } from "@/features/puzzles/learn-hub";
import { PageHeading } from "@/features/landing/page-heading";
import { TutorialGuide } from "@/features/landing/seo-guides";
import { AccountGate } from "@/features/puzzles/account-gate";
import { pageMetadata, jsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { PuzzlesOffline } from "@/features/puzzles/puzzles-offline";
import { CatalogueProvider } from "@/features/game/catalogue-context";

export const metadata = pageMetadata({
    title: "Monopoly Deal tutorial online free",
    description:
        "Free Monopoly Deal tutorial online in Deal Empire: seven short lessons on banking, property sets, rent, upgrades, stealing, Veto, and how to win.",
    path: "/learn",
});

const INTRO = (
    <PageHeading
        id="learn-title"
        eyebrow="Tutorial"
        title="Learn by playing"
        description="Seven one-turn lessons against Ava. Each takes under a minute and teaches one move you will use every game."
    />
);

const BREADCRUMB = breadcrumbJsonLd([
    { name: "Deal Empire", path: "/" },
    { name: "Tutorial", path: "/learn" },
]);

export default async function LearnPage() {
    const [catalogue, tutorial] = await Promise.all([getCatalogue(), getLessons()]);
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(BREADCRUMB)} />
            {!catalogue || !tutorial ? (
                <PuzzlesOffline intro={INTRO} what="The tutorial" />
            ) : (
                <CatalogueProvider catalogue={catalogue}>
                    <AccountGate next="/learn" intro={INTRO}>
                        <LearnHub lessons={tutorial.lessons} intro={INTRO} />
                    </AccountGate>
                </CatalogueProvider>
            )}
            <TutorialGuide />
        </>
    );
}
