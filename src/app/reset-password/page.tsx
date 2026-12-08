import { Suspense } from "react";
import { privateMetadata } from "@/lib/seo";
import { AuthCard } from "@/features/auth/auth-card";
import { FormSkeleton } from "@/features/auth/form-skeleton";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";

export const metadata = privateMetadata("Choose a new password");

export default function ResetPasswordPage() {
    return (
        <AuthCard title="Choose a new password" lead="Pick a password with at least 8 characters.">
            <Suspense fallback={<FormSkeleton fields={1} />}>
                <ResetPasswordForm />
            </Suspense>
        </AuthCard>
    );
}
