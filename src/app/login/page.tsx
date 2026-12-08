import { Suspense } from "react";
import { connection } from "next/server";
import { assetUrl } from "@/lib/asset-url";
import { privateMetadata } from "@/lib/seo";
import { AuthCard } from "@/features/auth/auth-card";
import { getSocialProviders } from "@/services/auth";
import { LoginForm } from "@/features/auth/login-form";
import { CARD_ART } from "@/features/landing/card-art";
import { AuthSwitch } from "@/features/auth/auth-switch";
import { FormSkeleton } from "@/features/auth/form-skeleton";

export const metadata = {
    ...privateMetadata("Log in"),
    description:
        "Log in to Deal Empire to pick up your Coins, sets, wins, and friends on any device.",
};

async function LoginWithProviders() {
    await connection();
    return <LoginForm providers={await getSocialProviders()} />;
}

export default function LoginPage() {
    return (
        <AuthCard
            eyebrow="Welcome back"
            title="Log in to your empire"
            lead="Your Coins, sets, and friends are right where you left them."
            footer={
                <Suspense fallback={null}>
                    <AuthSwitch prompt="New to Deal Empire?" label="Sign up" href="/signup" />
                </Suspense>
            }
            art={{
                src: assetUrl("/illustrations/auth/login.jpg"),
                title: "Your seat is waiting.",
                body: "Felix kept your table warm. Pick up your Coins, wins, and friends on any device.",
                cards: [CARD_ART.hostileTakeover, CARD_ART.mynt5, CARD_ART.veto],
            }}
        >
            <Suspense fallback={<FormSkeleton />}>
                <LoginWithProviders />
            </Suspense>
        </AuthCard>
    );
}
