"use client";

import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import type { Wallet } from "@/schemas/stats";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/asset-image";
import { claimComeback } from "@/lib/api/coin-tables";
import { setWallet } from "@/features/account/wallet-store";
import { VerifyEmailCard, isEmailNotVerified } from "@/features/account/verify-email";

export function ComebackOffer({ wallet }: { wallet: Wallet | null }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [needsVerify, setNeedsVerify] = useState(false);
    const coins = wallet?.comeback?.coins ?? 0;
    if (!wallet?.comeback?.available) return null;

    async function claim() {
        setBusy(true);
        setError(null);
        setNeedsVerify(false);
        try {
            setWallet(await claimComeback());
        } catch (e) {
            if (isEmailNotVerified(e)) setNeedsVerify(true);
            else setError(e instanceof Error ? e.message : "Couldn't claim the grant");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mb-5 grid gap-3">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald/40 bg-emerald/10 p-4">
                <AssetImage src="/coins/gold.png" alt="" width={40} height={40} />
                <div className="grid min-w-0 flex-1 gap-0.5">
                    <p className="font-semibold">Running low? Take a Comeback grant</p>
                    <p className="text-sm text-muted-foreground">
                        {coins.toLocaleString("en")} free Coins, once a day while your balance is
                        nearly empty.
                    </p>
                    {error ? <p className="text-xs text-destructive">{error}</p> : null}
                </div>
                <Button className="rounded-xl" disabled={busy} onClick={() => void claim()}>
                    {busy ? <Loader2Icon className="animate-spin" /> : null}
                    Claim {coins.toLocaleString("en")} Coins
                </Button>
            </div>
            {needsVerify ? <VerifyEmailCard role="alert" /> : null}
        </div>
    );
}
