"use client";

import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";
import { ApiError } from "@/lib/api/client";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { FLOATING_NOTICE } from "@/lib/floating-notice";
import { authErrorMessage } from "@/features/auth/auth-errors";
import { useState, useEffect, useSyncExternalStore } from "react";
import { MailWarningIcon, Loader2Icon, MailCheckIcon } from "lucide-react";

const noop = () => undefined;
const subscribeNever = () => noop;

const VERIFY_EMAIL_MESSAGE = "Verify your email to play";

export const isEmailNotVerified = (error: unknown) =>
    error instanceof ApiError && error.code === "EMAIL_NOT_VERIFIED";

let rechecked = false;

function useUnverifiedUser() {
    const { data: session, refetch } = authClient.useSession();
    const unverified = session?.user.emailVerified === false;
    useEffect(() => {
        if (!unverified || rechecked) return;
        rechecked = true;
        void refetch?.({ query: { disableCookieCache: true } });
    }, [unverified, refetch]);
    return unverified ? session.user : null;
}

function useResend(email: string | undefined) {
    const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
    const [error, setError] = useState<string | null>(null);
    async function resend() {
        if (!email) return;
        setState("sending");
        setError(null);
        const result = await authClient.sendVerificationEmail({ email, callbackURL: "/play" });
        if (result.error) {
            setError(authErrorMessage(result.error));
            setState("idle");
        } else setState("sent");
    }
    return { state, error, resend };
}

function useEmailVerification() {
    const user = useUnverifiedUser();
    return { user, ...useResend(user?.email) };
}

type VerifyEmailCardProps = {
    className?: string;
    role?: "status" | "alert";
};

export function VerifyEmailCard({ className, role = "status" }: VerifyEmailCardProps) {
    const { user, state, error, resend } = useEmailVerification();
    if (!user) return null;
    const Icon = state === "sent" ? MailCheckIcon : MailWarningIcon;
    const detail = error
        ? error
        : state === "sent"
          ? `New link sent to ${user.email}`
          : `We sent a link to ${user.email}`;
    return (
        <div
            role={role}
            className={cn(
                "relative overflow-hidden rounded-2xl border border-gold/40 bg-[#16120e]/95 text-left shadow-[0_16px_48px_-16px_rgb(0_0_0/85%),inset_0_1px_0_rgb(232_182_90/12%)] backdrop-blur-xl",
                className
            )}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-gold/55 to-transparent"
            />
            <div className="flex items-stretch gap-3 px-3.5 py-3 sm:px-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold/12 ring-1 ring-gold/35">
                    <Icon className="size-4 text-gold" aria-hidden="true" />
                </span>
                <div className="grid min-w-0 flex-1 gap-0.5 self-center">
                    <p className="text-sm font-semibold tracking-tight text-foreground">
                        {VERIFY_EMAIL_MESSAGE}
                    </p>
                    <p className="truncate text-[0.7rem] leading-snug text-muted-foreground">
                        {detail}
                    </p>
                </div>
                <Button
                    type="button"
                    size="sm"
                    className="h-9 shrink-0 self-center rounded-xl bg-gold px-3 text-xs font-semibold text-[#1b1206] hover:bg-gold/90"
                    disabled={state !== "idle"}
                    onClick={() => void resend()}
                >
                    {state === "sending" ? <Loader2Icon className="animate-spin" /> : null}
                    {state === "sent" ? "Sent" : "Resend link"}
                </Button>
            </div>
        </div>
    );
}

type VerifyEmailNoticeProps = {
    className?: string;
};

export function VerifyEmailNotice({ className }: VerifyEmailNoticeProps) {
    const mounted = useSyncExternalStore(
        subscribeNever,
        () => true,
        () => false
    );
    if (!mounted) return null;
    return createPortal(
        <VerifyEmailCard
            className={cn(
                FLOATING_NOTICE,
                "animate-in fade-in slide-in-from-top-2 duration-300",
                className
            )}
        />,
        document.body
    );
}
