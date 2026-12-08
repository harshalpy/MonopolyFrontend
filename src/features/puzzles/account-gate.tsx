"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { StatusCard } from "./status-card";
import { PuzzleFrame } from "./puzzle-frame";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { withNext } from "@/features/auth/auth-next";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { refreshWallet } from "@/features/account/wallet-store";

export function AccountGate({
    next,
    intro,
    children,
    pendingShell,
}: {
    next: "/learn" | "/daily";
    intro: ReactNode;
    children: ReactNode;
    /** Shown while session resolves; prefer a skeleton that keeps the intro painted. */
    pendingShell?: ReactNode;
}) {
    const { data: session, isPending } = authClient.useSession();

    useEffect(() => {
        if (session?.user.id) void refreshWallet();
    }, [session?.user.id]);

    if (session) return children;
    if (isPending)
        return (
            pendingShell ?? (
                <PuzzleFrame intro={intro}>
                    <div
                        className="mx-auto grid w-full max-w-3xl animate-pulse gap-4 py-8"
                        aria-busy="true"
                        aria-label="Loading"
                    >
                        <div className="min-h-40 rounded-2xl bg-white/[0.06]" />
                    </div>
                </PuzzleFrame>
            )
        );

    return (
        <PuzzleFrame intro={intro}>
            <StatusCard>
                <p className="text-lg font-semibold">Create a free account to play</p>
                <p className="text-muted-foreground">
                    Your Coins, streak, and progress are saved to your account on every device.
                </p>
                <div className="grid w-full gap-2 sm:grid-cols-2">
                    <Button size="lg" className={PRIMARY_BUTTON} asChild>
                        <Link href={withNext("/signup", next)}>Sign up</Link>
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        className="h-11 rounded-xl border-white/15"
                        asChild
                    >
                        <Link href={withNext("/login", next)}>Log in</Link>
                    </Button>
                </div>
            </StatusCard>
        </PuzzleFrame>
    );
}
