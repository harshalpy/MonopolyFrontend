"use client";

import { FormField } from "./form-field";
import { PRIMARY_BUTTON } from "./auth-styles";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { authErrorMessage } from "./auth-errors";
import { useState, type FormEvent } from "react";
import { Turnstile, useCaptcha } from "./turnstile";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { MailCheckIcon, Loader2Icon, CircleAlertIcon, MailIcon } from "lucide-react";

export function ForgotPasswordForm() {
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState(false);
    const [pending, setPending] = useState(false);
    const captcha = useCaptcha();

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError(null);
        const { error } = await authClient.requestPasswordReset({
            email: String(form.get("email")),
            redirectTo: "/reset-password",
            fetchOptions: { headers: captcha.headers },
        });
        setPending(false);
        if (error) {
            setError(authErrorMessage(error));
            captcha.reset();
        } else setSent(true);
    }

    if (sent) {
        return (
            <Alert className="border-success/30 bg-success/8">
                <MailCheckIcon className="text-success" />
                <AlertTitle>Check your inbox</AlertTitle>
                <AlertDescription>
                    If that email has an account, we sent it a link to choose a new password.
                </AlertDescription>
            </Alert>
        );
    }

    return (
        <form onSubmit={(event) => void onSubmit(event)} className="grid gap-3 tall:gap-4">
            {error ? (
                <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}
            <FormField
                id="email"
                icon={MailIcon}
                label="Email"
                type="email"
                autoComplete="email"
                required
            />
            <Turnstile round={captcha.round} onToken={captcha.setToken} action="password-reset" />
            <Button
                type="submit"
                size="lg"
                className={PRIMARY_BUTTON}
                disabled={pending || !captcha.ready}
            >
                {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
                Send reset link
            </Button>
        </form>
    );
}
