"use client";

import Link from "next/link";
import { assetUrl } from "@/lib/asset-url";
import { authClient } from "@/lib/auth-client";
import { AuthCard } from "@/features/auth/auth-card";
import { withNext } from "@/features/auth/auth-next";
import type { SocialProvider } from "@/schemas/auth";
import { LoginForm } from "@/features/auth/login-form";
import { CARD_ART } from "@/features/landing/card-art";
import { Suspense, useEffect, type ReactNode } from "react";
import { FormSkeleton } from "@/features/auth/form-skeleton";
import { refreshWallet } from "@/features/account/wallet-store";

export function HubSessionGate({
    providers,
    children,
    pendingShell,
}: {
    providers: readonly SocialProvider[];
    children: ReactNode;
    pendingShell: ReactNode;
}) {
    const { data: session, isPending } = authClient.useSession();

    useEffect(() => {
        if (session?.user.id) void refreshWallet();
    }, [session?.user.id]);

    if (session) return children;
    if (isPending) return pendingShell;
    return <SignedOut providers={providers} />;
}

function SignedOut({ providers }: { providers: readonly SocialProvider[] }) {
    const next = "/play";
    return (
        <AuthCard
            eyebrow="Play"
            title="Log in to take your seat"
            lead="Sign in to create a room or join a table, and keep your Coins, wins, and friends on every device."
            footer={
                <p className="mt-6 text-center text-sm text-muted-foreground">
                    New to Deal Empire?{" "}
                    <Link
                        href={withNext("/signup", next)}
                        className="font-semibold text-gold underline-offset-4 hover:underline"
                    >
                        Create an account
                    </Link>
                </p>
            }
            art={{
                src: assetUrl("/illustrations/auth/login.jpg"),
                title: "Your seat is waiting.",
                body: "Log in once and you’ll land on create or join same table energy as an invite.",
                cards: [CARD_ART.hostileTakeover, CARD_ART.mynt5, CARD_ART.veto],
            }}
        >
            <Suspense fallback={<FormSkeleton />}>
                <LoginForm providers={providers} callbackUrl={next} deferCaptcha />
            </Suspense>
        </AuthCard>
    );
}
