"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type StatusCardProps = {
    children: ReactNode;
    wide?: boolean;
    role?: "status" | "alert";
    className?: string;
};

export function StatusCard({ children, wide = false, role, className }: StatusCardProps) {
    return (
        <div className={wide ? "site-container" : "mx-auto w-full max-w-3xl"}>
            <div
                role={role}
                className={cn(
                    "grid max-w-xl justify-items-start gap-3 rounded-3xl border border-white/10 bg-[#0b0b0b]/85 p-6 text-left sm:p-7",
                    className
                )}
            >
                {children}
            </div>
        </div>
    );
}

export function RetryButton({ onRetry }: { onRetry?: () => void }) {
    const router = useRouter();
    return (
        <Button
            variant="outline"
            size="lg"
            className="h-11 rounded-xl border-white/15 px-5"
            onClick={onRetry ?? (() => router.refresh())}
        >
            <RotateCcwIcon data-icon="inline-start" />
            Retry
        </Button>
    );
}
