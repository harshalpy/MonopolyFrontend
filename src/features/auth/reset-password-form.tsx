"use client";

import Link from "next/link";
import { FormField } from "./form-field";
import { PRIMARY_BUTTON } from "./auth-styles";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { authErrorMessage } from "./auth-errors";
import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Loader2Icon, CircleAlertIcon, CircleCheckIcon, LockIcon } from "lucide-react";

export function ResetPasswordForm() {
    const params = useSearchParams();
    const token = params.get("token");
    const linkError = params.get("error") ?? (token ? null : "INVALID_TOKEN");
    const [error, setError] = useState(linkError ? authErrorMessage(linkError) : null);
    const [done, setDone] = useState(false);
    const [pending, setPending] = useState(false);

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!token) return;
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError(null);
        const { error } = await authClient.resetPassword({
            newPassword: String(form.get("password")),
            token,
        });
        setPending(false);
        if (error) {
            setError(authErrorMessage(error));
            return;
        }
        setDone(true);
        authClient.$store.notify("$sessionSignal");
    }

    if (done) {
        return (
            <div className="grid gap-3 tall:gap-4">
                <Alert className="border-success/30 bg-success/8">
                    <CircleCheckIcon className="text-success" />
                    <AlertTitle>Password updated</AlertTitle>
                    <AlertDescription>
                        You were signed out everywhere. Log in with it now.
                    </AlertDescription>
                </Alert>
                <Button size="lg" className={PRIMARY_BUTTON} asChild>
                    <Link href="/login">Log in</Link>
                </Button>
            </div>
        );
    }

    return (
        <form onSubmit={(event) => void onSubmit(event)} className="grid gap-3 tall:gap-4">
            {error ? (
                <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertDescription>
                        {error}{" "}
                        {linkError ? (
                            <Link href="/forgot-password" className="underline underline-offset-4">
                                Get a new link
                            </Link>
                        ) : null}
                    </AlertDescription>
                </Alert>
            ) : null}
            <FormField
                id="password"
                icon={LockIcon}
                label="New password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                disabled={!token}
            />
            <Button type="submit" size="lg" className={PRIMARY_BUTTON} disabled={pending || !token}>
                {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
                Save new password
            </Button>
        </form>
    );
}
