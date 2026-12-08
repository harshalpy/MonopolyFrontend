import Link from "next/link";
import { cn } from "@/lib/utils";
import { APP_LINK } from "./nav-links";
import { SmartphoneIcon } from "lucide-react";

export function GetAppLink({
    className,
    compact = false,
    onNavigate,
}: {
    className?: string;
    compact?: boolean;
    onNavigate?: () => void;
}) {
    return (
        <Link
            href={APP_LINK.href}
            onClick={onNavigate}
            title={APP_LINK.label}
            className={cn(
                "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-gold/35 px-3 text-sm font-semibold text-gold transition-colors hover:border-gold/70 hover:bg-gold/10 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none",
                compact && "w-9 px-0 xl:w-auto xl:px-3",
                className
            )}
        >
            <SmartphoneIcon className="size-4" aria-hidden="true" />
            <span className={cn(compact && "sr-only xl:not-sr-only")}>{APP_LINK.label}</span>
        </Link>
    );
}
