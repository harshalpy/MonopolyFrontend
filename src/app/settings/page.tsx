import { Suspense } from "react";
import { privateMetadata } from "@/lib/seo";
import { AuthCard } from "@/features/auth/auth-card";
import { FormSkeleton } from "@/features/auth/form-skeleton";
import { AccountSettings } from "@/features/account/account-settings";

export const metadata = privateMetadata("Settings");

export default function SettingsPage() {
    return (
        <AuthCard title="Settings" lead="Choose the name other players see at the table.">
            <Suspense fallback={<FormSkeleton />}>
                <AccountSettings />
            </Suspense>
        </AuthCard>
    );
}
