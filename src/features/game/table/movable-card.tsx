import { cn } from "@/lib/utils";
import { MoveIcon, ArrowUpFromLineIcon } from "lucide-react";

export const MOVABLE_CARD =
    "group relative isolate shrink-0 rounded-lg outline-none transition-transform duration-150 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:ring-2 focus-visible:ring-gold/70";

export function MovableBadge({
    action,
    compact = false,
}: {
    action: "place" | "move";
    /** Fit on xs bank cards so the pill doesn't spill onto the neighbor or the props divider. */
    compact?: boolean;
}) {
    const Icon = action === "place" ? ArrowUpFromLineIcon : MoveIcon;
    return (
        <span
            aria-hidden="true"
            className={cn(
                "pointer-events-none absolute bottom-1 left-1/2 z-10 inline-flex -translate-x-1/2 items-center rounded-full bg-gold font-bold tracking-wide text-black uppercase shadow-[0_2px_8px_rgb(0_0_0/0.6)]",
                compact
                    ? "max-w-[calc(100%-2px)] gap-0.5 px-1 py-px text-[0.55rem] [&_svg]:size-2.5"
                    : "gap-1 px-2 py-0.5 text-[0.65rem] [&_svg]:size-3"
            )}
        >
            <Icon className="shrink-0" />
            <span className={cn(compact && "truncate")}>
                {action === "place" ? "Place" : "Move"}
            </span>
        </span>
    );
}
