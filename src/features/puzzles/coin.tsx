import { cn } from "@/lib/utils";
import { ShieldIcon } from "lucide-react";
import { AssetImage } from "@/components/asset-image";

const TIERS = ["gold", "silver", "bronze"] as const;
type Tier = (typeof TIERS)[number];

export const tierFor = (index: number): Tier =>
    TIERS[Math.min(index, TIERS.length - 1)] ?? "bronze";

export function Coin({
    tier = "gold",
    size = 20,
    className,
}: {
    tier?: Tier;
    size?: number;
    className?: string;
}) {
    return (
        <AssetImage
            src={`/coins/${tier}.png`}
            alt=""
            width={size}
            height={size}
            className={cn("shrink-0 drop-shadow-[0_2px_6px_rgb(0_0_0/50%)]", className)}
        />
    );
}

export function CoinBalance({ coins, className }: { coins: number | null; className?: string }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 py-1 pr-3.5 pl-1 text-sm font-semibold text-gold tabular-nums",
                className
            )}
            aria-label={coins === null ? "Coin balance loading" : `${coins} Coins`}
        >
            <Coin size={24} />
            {coins === null ? "-" : coins.toLocaleString("en")}
        </span>
    );
}

export function ShieldBalance({ shields }: { shields: number }) {
    const active = shields > 0;
    return (
        <span
            title="A No-Coin-Loss Shield keeps your Coins when you lose your next Coin-table match."
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border py-1 pr-3 pl-2 text-sm font-semibold tabular-nums",
                active
                    ? "border-sky-300/40 bg-sky-300/10 text-sky-200"
                    : "border-white/10 bg-white/[0.03] text-muted-foreground"
            )}
            aria-label={`${shields} No-Coin-Loss ${shields === 1 ? "Shield" : "Shields"}`}
        >
            <ShieldIcon className={cn("size-4", active && "fill-sky-300/60")} aria-hidden="true" />
            {active ? `${shields} Shield${shields === 1 ? "" : "s"} active` : "No Shield"}
        </span>
    );
}
