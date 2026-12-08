"use client";

import Link from "next/link";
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
import { Loader2Icon, CircleAlertIcon, LockIcon, MailIcon } from "lucide-react";

type LoginFormProps = {
    providers: readonly SocialProvider[];
    callbackUrl?: string;
    /** Delay loading Turnstile until the user focuses the form (gated /play). */
    deferCaptcha?: boolean;
};

export function LoginForm({ providers, callbackUrl, deferCaptcha = false }: LoginFormProps) {
    const router = useRouter();
    const search = useSearchParams();
    const next = safeCallbackUrl(callbackUrl ?? search.get("next"));
    const oauthError = search.get("error");
    const [error, setError] = useState(oauthError ? authErrorMessage(oauthError) : null);
    const [pending, setPending] = useState(false);
    const [captchaActive, setCaptchaActive] = useState(!deferCaptcha);
    const captcha = useCaptcha();

    function armCaptcha() {
        if (deferCaptcha) setCaptchaActive(true);
    }

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        armCaptcha();
        if (captcha.enabled && !captcha.ready) {
            setError("Complete the security check, then try again.");
            return;
        }
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError(null);
        const { error } = await authClient.signIn.email({
            email: String(form.get("email")),
            password: String(form.get("password")),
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
            <SocialButtons
                providers={providers}
                onError={setError}
                callbackUrl={next}
                onInteract={armCaptcha}
            />
            <form
                onSubmit={(event) => void onSubmit(event)}
                onFocusCapture={armCaptcha}
                className="grid gap-3 tall:gap-4"
            >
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
                    autoComplete="current-password"
                    required
                    hint={
                        <Link
                            href="/forgot-password"
                            className="-my-3 -mr-1 inline-block px-1 py-3 text-xs font-medium text-gold/90 underline-offset-4 hover:text-gold hover:underline"
                        >
                            Forgot password?
                        </Link>
                    }
                />
                <Turnstile
                    round={captcha.round}
                    onToken={captcha.setToken}
                    action="login"
                    defer={deferCaptcha}
                    active={captchaActive}
                />
                <Button
                    type="submit"
                    size="lg"
                    className={PRIMARY_BUTTON}
                    disabled={pending || (captchaActive && !captcha.ready)}
                >
                    {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
                    Log in
                </Button>
            </form>
        </div>
    );
}
