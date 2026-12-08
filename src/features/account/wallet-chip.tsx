"use client";

import { cn } from "@/lib/utils";
import { ShieldIcon } from "lucide-react";
import { useWallet } from "./wallet-store";
import { Coin } from "@/features/puzzles/coin";
import { authClient } from "@/lib/auth-client";

function formatCoins(coins: number) {
    if (coins < 100_000) return coins.toLocaleString("en");
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(
        coins
    );
}

export function WalletChip({ className }: { className?: string }) {
    const { data: session } = authClient.useSession();
    const wallet = useWallet(session?.user.id);
    if (!session) return null;
    const label = wallet
        ? `${wallet.coins.toLocaleString("en")} Coins${wallet.shields > 0 ? `, ${wallet.shields} No-Coin-Loss ${wallet.shields === 1 ? "Shield" : "Shields"}` : ""}`
        : "Coins loading";
    return (
        <span
            aria-label={label}
            title={label}
            className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-gold/35 bg-[linear-gradient(180deg,rgb(232_182_90/18%),rgb(232_182_90/6%))] py-1 pr-3 pl-1 text-sm font-semibold text-gold shadow-[inset_0_1px_0_rgb(255_255_255/8%)]",
                className
            )}
        >
            <Coin size={26} />
            <span className="tabular-nums">{wallet ? formatCoins(wallet.coins) : "-"}</span>
            {wallet && wallet.shields > 0 ? (
                <span className="ml-1 inline-flex items-center gap-0.5 border-l border-gold/25 pl-1.5 text-sky-200">
                    <ShieldIcon className="size-3.5 fill-sky-300/60" aria-hidden="true" />
                    <span className="tabular-nums">{wallet.shields}</span>
                </span>
            ) : null}
        </span>
    );
}
