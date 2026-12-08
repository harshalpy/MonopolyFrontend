import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { WalletIcon } from "lucide-react";

type BankBoxProps = {
    total: number;
    goal: number;
    count: number;
    children: ReactNode;
};

export function BankBox({ total, goal, count, children }: BankBoxProps) {
    return (
        <div className="grid gap-2.5 rounded-2xl border border-white/10 bg-black/45 p-3 shadow-[inset_0_1px_0_rgb(255_255_255/4%)]">
            <div className="flex items-center gap-2 text-sm">
                <WalletIcon className="size-4 text-gold" aria-hidden="true" />
                <span className="font-medium">Bank</span>
                <span
                    className={cn(
                        "font-semibold tabular-nums",
                        total >= goal ? "text-success" : "text-gold"
                    )}
                >
                    {total}M
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">/{goal}M</span>
                <span className="ml-auto text-xs text-muted-foreground">
                    {count} {count === 1 ? "card" : "cards"}
                </span>
            </div>
            {count === 0 ? (
                <p className="text-sm text-muted-foreground">The bank is empty.</p>
            ) : (
                <div className="flex flex-wrap gap-2.5">{children}</div>
            )}
        </div>
    );
}
