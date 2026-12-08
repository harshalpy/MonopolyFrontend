import { Suspense } from "react";
import { Loader2Icon } from "lucide-react";
import { notFound } from "next/navigation";
import { privateMetadata } from "@/lib/seo";
import { getCatalogue } from "@/services/game";
import { MatchDetailScreen } from "@/features/matches/match-detail";
import { CatalogueProvider } from "@/features/game/catalogue-context";

export const metadata = privateMetadata("Match");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Match({ params }: PageProps<"/matches/[id]">) {
    const { id } = await params;
    if (!UUID.test(id)) notFound();
    const catalogue = await getCatalogue();
    if (!catalogue) return <MatchDetailScreen id={id} withLog={false} />;
    return (
        <CatalogueProvider catalogue={catalogue}>
            <MatchDetailScreen id={id} withLog />
        </CatalogueProvider>
    );
}

export default function MatchPage(props: PageProps<"/matches/[id]">) {
    return (
        <Suspense
            fallback={
                <main className="grid flex-1 place-items-center">
                    <Loader2Icon className="size-8 animate-spin text-gold" aria-label="Loading" />
                </main>
            }
        >
            <Match {...props} />
        </Suspense>
    );
}
