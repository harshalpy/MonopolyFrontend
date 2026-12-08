import { Suspense } from "react";
import { privateMetadata } from "@/lib/seo";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthSwitch } from "@/features/auth/auth-switch";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";

export const metadata = privateMetadata("Forgot password");

export default function ForgotPasswordPage() {
    return (
        <AuthCard
            title="Reset your password"
            lead="Enter your account's email and we'll send you a link to choose a new password."
            footer={
                <Suspense fallback={null}>
                    <AuthSwitch prompt="Remembered it?" label="Log in" href="/login" />
                </Suspense>
            }
        >
            <ForgotPasswordForm />
        </AuthCard>
    );
}
