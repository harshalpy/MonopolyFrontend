import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";
import { connection } from "next/server";
import { assetUrl } from "@/lib/asset-url";
import { getRoomDefaults } from "@/services/game";
import { AuthCard } from "@/features/auth/auth-card";
import { getSocialProviders } from "@/services/auth";
import { CARD_ART } from "@/features/landing/card-art";
import { AuthSwitch } from "@/features/auth/auth-switch";
import { SignupForm } from "@/features/auth/signup-form";
import { FormSkeleton } from "@/features/auth/form-skeleton";
import { goalInvite } from "@/features/landing/marketing-copy";

export const metadata = pageMetadata({
    title: "Sign up to play Monopoly Deal online free",
    description:
        "Create a free Deal Empire account and play Monopoly Deal online free - bots, friends, multiplayer tables, and Coin stakes in under a minute.",
    path: "/signup",
});

async function SignupWithProviders() {
    await connection();
    return <SignupForm providers={await getSocialProviders()} />;
}

export default async function SignupPage() {
    const defaults = await getRoomDefaults();
    return (
        <AuthCard
            eyebrow="Join the table"
            title="Create your account"
            lead="Free to play, and it takes less than a minute."
            footer={
                <Suspense fallback={null}>
                    <AuthSwitch prompt="Already playing?" label="Log in" href="/login" />
                </Suspense>
            }
            art={{
                src: assetUrl("/illustrations/auth/signup.jpg"),
                title: "Your starter deck is ready.",
                body: `${goalInvite(defaults)} Every new player gets:`,
                cards: [CARD_ART.fernHill, CARD_ART.twinWild, CARD_ART.citywideRent],
                points: [
                    "Unlimited solo matches against bots",
                    "Unlimited free rooms with friends",
                    "Coin tables whenever you're ready",
                ],
            }}
        >
            <Suspense fallback={<FormSkeleton fields={3} />}>
                <SignupWithProviders />
            </Suspense>
        </AuthCard>
    );
}
