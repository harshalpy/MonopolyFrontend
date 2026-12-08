"use client";

import Link from "next/link";
import { Suspense } from "react";
import { assetUrl } from "@/lib/asset-url";
import { AuthCard } from "@/features/auth/auth-card";
import { withNext } from "@/features/auth/auth-next";
import type { SocialProvider } from "@/schemas/auth";
import { LoginForm } from "@/features/auth/login-form";
import { CARD_ART } from "@/features/landing/card-art";
import { FormSkeleton } from "@/features/auth/form-skeleton";

type InviteGateProps = {
    code: string;
    providers: readonly SocialProvider[];
};

export function InviteGate({ code, providers }: InviteGateProps) {
    const next = `/room/${code}`;
    return (
        <AuthCard
            eyebrow={`Table ${code}`}
            title="Log in to take your seat"
            lead="Sign in to join this match and keep your Coins, wins, and friends on every device."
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
                body: `Room ${code} is waiting. Log in once, then confirm to take your seat.`,
                cards: [CARD_ART.hostileTakeover, CARD_ART.mynt5, CARD_ART.veto],
            }}
        >
            <Suspense fallback={<FormSkeleton />}>
                <LoginForm providers={providers} callbackUrl={next} />
            </Suspense>
        </AuthCard>
    );
}
