import Image from "next/image";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/asset-url";
import type { Achievement } from "@/schemas/progress";
import { UsersIcon, SwordsIcon, LibraryIcon, TrendingUpIcon, type LucideIcon } from "lucide-react";

const TIER = [
    { name: "Bronze", ring: "ring-[#c07a46]", bg: "bg-[linear-gradient(135deg,#e2a77a,#9a5b32)]" },
    { name: "Silver", ring: "ring-[#c9ced8]", bg: "bg-[linear-gradient(135deg,#eef0f4,#9ca3af)]" },
    { name: "Gold", ring: "ring-gold", bg: "bg-[linear-gradient(135deg,#f5d58a,#c9922f)]" },
] as const;

const GROUP_ICON: Record<Achievement["group"], LucideIcon> = {
    growth: TrendingUpIcon,
    collection: LibraryIcon,
    social: UsersIcon,
    gameplay: SwordsIcon,
};

const ART = new Set([
    "rising-tycoon",
    "regular",
    "daily-dealer",
    "city-builder",
    "team-player",
    "well-liked",
    "tycoon",
    "landlord",
    "pickpocket",
    "denied",
    "rent-day",
    "high-roller",
]);

export function Medal({
    id,
    group,
    tier,
    size = "md",
}: {
    id: string;
    group: Achievement["group"];
    tier: number;
    size?: "sm" | "md";
}) {
    const Icon = GROUP_ICON[group];
    const metal = tier > 0 ? TIER[Math.min(tier, 3) - 1] : null;
    if (ART.has(id)) {
        const px = size === "sm" ? 32 : 48;
        return (
            <Image
                src={assetUrl(`/achievements/${id}.webp`)}
                alt=""
                width={px}
                height={px}
                className={cn(
                    "shrink-0 rounded-full",
                    size === "sm" ? "size-8" : "size-12",
                    metal
                        ? cn("shadow-[0_6px_18px_-6px_rgb(0_0_0/70%)] ring-2", metal.ring)
                        : "opacity-40 grayscale"
                )}
            />
        );
    }
    return (
        <span
            className={cn(
                "grid shrink-0 place-items-center rounded-full",
                size === "sm" ? "size-8" : "size-12",
                metal
                    ? cn(
                          metal.bg,
                          "text-black/75 shadow-[0_6px_18px_-6px_rgb(0_0_0/70%)] ring-2",
                          metal.ring
                      )
                    : "border border-dashed border-white/20 text-muted-foreground"
            )}
            aria-hidden="true"
        >
            <Icon className={size === "sm" ? "size-4" : "size-5"} />
        </span>
    );
}

export const tierName = (tier: number) =>
    tier > 0 ? (TIER[Math.min(tier, 3) - 1]?.name ?? "") : "Locked";
