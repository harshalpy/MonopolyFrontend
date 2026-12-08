import { AssetImage } from "@/components/asset-image";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeading } from "@/features/landing/page-heading";
import { CoinTablesGuide } from "@/features/landing/seo-guides";
import { CoinTablePlay } from "@/features/coin-tables/coin-table-play";

export function CoinTables() {
    return (
        <section aria-labelledby="coin-title">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                <div className="grid gap-5">
                    <PageHeading
                        id="coin-title"
                        eyebrow="Coin tables"
                        title="Winner collects every entry."
                        description="Pick a table size and a tier. Every player pays the same entry, there's no house fee, and you're matched with players who picked the same table."
                    />
                    <div className="relative max-w-md overflow-hidden mask-[radial-gradient(ellipse_at_center,black_55%,transparent_78%)]">
                        <AssetImage
                            src="/illustrations/coin-tables.jpg"
                            alt="Felix dealing at a four-seat coin table"
                            width={1152}
                            height={864}
                            sizes="(max-width: 1023px) 100vw, 460px"
                            className="h-auto w-full"
                        />
                    </div>
                </div>
                <Card className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_-20%,rgb(232_182_90/14%),transparent_60%),linear-gradient(180deg,#161616,#0a0a0a)] py-5 shadow-[inset_0_1px_0_rgb(255_255_255/7%),0_30px_60px_-20px_rgb(0_0_0/85%)] ring-1 ring-gold/25">
                    <div aria-hidden="true" className="felt-texture absolute inset-0 -z-10" />
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-6 top-0 -z-10 h-px bg-linear-to-r from-transparent via-gold/60 to-transparent"
                    />
                    <CardContent className="px-4 sm:px-5">
                        <CoinTablePlay />
                    </CardContent>
                </Card>
            </div>
            <CoinTablesGuide />
        </section>
    );
}
