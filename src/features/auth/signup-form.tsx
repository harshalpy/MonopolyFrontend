"use client";

import { FormField } from "./form-field";
import { safeCallbackUrl } from "./auth-next";
import { PRIMARY_BUTTON } from "./auth-styles";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { authErrorMessage } from "./auth-errors";
import { SocialButtons } from "./social-buttons";
import { useState, type FormEvent } from "react";
import { Turnstile, useCaptcha } from "./turnstile";
import type { SocialProvider } from "@/schemas/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2Icon, CircleAlertIcon, LockIcon, MailIcon, UserIcon } from "lucide-react";

export function SignupForm({ providers }: { providers: readonly SocialProvider[] }) {
    const router = useRouter();
    const next = safeCallbackUrl(useSearchParams().get("next"));
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const captcha = useCaptcha();

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError(null);
        const { error } = await authClient.signUp.email({
            name: String(form.get("name")).trim(),
            email: String(form.get("email")),
            password: String(form.get("password")),
            newsletterConsent: form.get("newsletter") === "on",
            callbackURL: next,
            fetchOptions: { headers: captcha.headers },
        });
        if (error) {
            setPending(false);
            setError(authErrorMessage(error));
            captcha.reset();
            return;
        }
        router.push(next);
        router.refresh();
    }

    return (
        <div className="grid gap-4 tall:gap-5">
            {error ? (
                <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}
            <SocialButtons providers={providers} onError={setError} callbackUrl={next} />
            <form onSubmit={(event) => void onSubmit(event)} className="grid gap-3 tall:gap-4">
                <FormField
                    id="name"
                    icon={UserIcon}
                    label="Display name"
                    autoComplete="nickname"
                    maxLength={32}
                    required
                />
                <FormField
                    id="email"
                    icon={MailIcon}
                    label="Email"
                    type="email"
                    autoComplete="email"
                    required
                />
                <FormField
                    id="password"
                    icon={LockIcon}
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    hint={<span className="text-xs text-muted-foreground">8+ characters</span>}
                />
                <label className="flex items-start gap-3 text-sm leading-snug text-muted-foreground">
                    <input
                        id="newsletter"
                        name="newsletter"
                        type="checkbox"
                        className="mt-0.5 size-4 shrink-0 rounded border border-input accent-primary"
                    />
                    <span>
                        Email me news and tips about Deal Empire. Optional you can change this
                        later.
                    </span>
                </label>
                <Turnstile round={captcha.round} onToken={captcha.setToken} action="signup" />
                <Button
                    type="submit"
                    size="lg"
                    className={PRIMARY_BUTTON}
                    disabled={pending || !captcha.ready}
                >
                    {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
                    Create account
                </Button>
            </form>
        </div>
    );
}
