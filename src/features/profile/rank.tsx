import { cn } from "@/lib/utils";
import { TrophyIcon } from "lucide-react";
import type { Rank } from "@/schemas/progress";

const n = (value: number) => value.toLocaleString("en");

const TIER_STYLE: Record<string, { badge: string; text: string; bar: string }> = {
    bronze: {
        badge: "from-[#e3a574] to-[#8a4f25] shadow-[0_0_24px_rgb(192_122_70/45%)]",
        text: "text-[#e3a574]",
        bar: "from-[#8a4f25] to-[#e3a574]",
    },
    silver: {
        badge: "from-[#f1f3f7] to-[#8b919c] shadow-[0_0_24px_rgb(220_224_232/40%)]",
        text: "text-[#dfe3ea]",
        bar: "from-[#8b919c] to-[#f1f3f7]",
    },
    gold: {
        badge: "from-[#f6d892] to-[#b9822f] shadow-[0_0_26px_rgb(232_182_90/55%)]",
        text: "text-gold",
        bar: "from-[#b9822f] to-[#f6d892]",
    },
    diamond: {
        badge: "from-[#d6ecff] to-[#4f8fd8] shadow-[0_0_28px_rgb(143_190_255/55%)]",
        text: "text-[#a9d2ff]",
        bar: "from-[#4f8fd8] to-[#d6ecff]",
    },
    legend: {
        badge: "from-[#f6d892] via-[#c07ce0] to-[#5b3a9e] shadow-[0_0_30px_rgb(192_124_224/60%)]",
        text: "text-[#e2b8ff]",
        bar: "from-[#5b3a9e] via-[#c07ce0] to-[#f6d892]",
    },
};

const styleOf = (id: string) => TIER_STYLE[id] ?? TIER_STYLE.bronze!;

function RankBadge({ tier, size = "md" }: { tier: Rank["tier"]; size?: "sm" | "md" | "lg" }) {
    const dims = {
        sm: "size-6 [&_svg]:size-3.5",
        md: "size-10 [&_svg]:size-5",
        lg: "size-16 [&_svg]:size-8",
    };
    return (
        <span
            aria-hidden="true"
            className={cn(
                "grid shrink-0 place-items-center rounded-full bg-linear-to-b text-black/70 ring-2 ring-black/30",
                styleOf(tier.id).badge,
                dims[size]
            )}
        >
            <TrophyIcon strokeWidth={2.4} />
        </span>
    );
}

export function RankChip({ rank }: { rank: Rank }) {
    return (
        <span
            className={cn(
                "flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] py-0.5 pr-2.5 pl-0.5 text-sm font-semibold tabular-nums",
                styleOf(rank.tier.id).text
            )}
            title={`${rank.tier.name} rank · ${n(rank.trophies)} trophies`}
        >
            <RankBadge tier={rank.tier} size="sm" />
            {rank.tier.name} · {n(rank.trophies)}
        </span>
    );
}

export function RankCard({ rank }: { rank: Rank }) {
    const style = styleOf(rank.tier.id);
    const span = rank.next ? rank.next.min - rank.tier.min : 1;
    const share = rank.next ? Math.min(1, (rank.trophies - rank.tier.min) / span) : 1;
    return (
        <section
            aria-label={`${rank.tier.name} rank, ${rank.trophies} trophies`}
            className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(ellipse_at_0%_0%,rgb(232_182_90/14%),transparent_55%),linear-gradient(180deg,#141414,#0a0a0a)] p-5 sm:p-6"
        >
            <div className="flex flex-wrap items-center gap-4">
                <RankBadge tier={rank.tier} size="lg" />
                <div className="grid min-w-0 flex-1 gap-0.5">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Rank
                    </p>
                    <p className={cn("text-2xl font-semibold tracking-tight", style.text)}>
                        {rank.tier.name}
                    </p>
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
                        <TrophyIcon className="size-4 text-gold" aria-hidden="true" />
                        <span className="font-semibold text-foreground">
                            {n(rank.trophies)}
                        </span>{" "}
                        trophies
                    </p>
                </div>
                {rank.next ? (
                    <div className="flex items-center gap-2 text-right">
                        <div className="grid gap-0.5">
                            <p className="text-xs text-muted-foreground">Next</p>
                            <p className={cn("font-semibold", styleOf(rank.next.id).text)}>
                                {rank.next.name}
                            </p>
                            <p className="text-xs font-semibold text-gold tabular-nums">
                                +{n(rank.next.coins)} Coins
                            </p>
                        </div>
                        <RankBadge tier={rank.next} />
                    </div>
                ) : (
                    <p className={cn("text-sm font-semibold", style.text)}>Top rank reached</p>
                )}
            </div>
            <div className="mt-4 grid gap-1.5">
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                        className={cn("h-full rounded-full bg-linear-to-r", style.bar)}
                        style={{ width: `${Math.max(3, share * 100)}%` }}
                    />
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                    <span>
                        {rank.next
                            ? `${n(rank.next.min - rank.trophies)} trophies to ${rank.next.name}`
                            : `${n(rank.trophies)} trophies`}
                    </span>
                    <span>Win matches to climb · you never drop below {rank.tier.name}</span>
                </div>
            </div>
        </section>
    );
}
