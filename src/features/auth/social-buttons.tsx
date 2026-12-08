"use client";

import { useState } from "react";
import { GoogleIcon } from "./brand-icons";
import { Loader2Icon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { authErrorMessage } from "./auth-errors";
import type { SocialProvider } from "@/schemas/auth";
import { safeCallbackUrl, withNext } from "./auth-next";

const PROVIDERS = {
    google: { label: "Continue with Google", Icon: GoogleIcon },
} as const;

type SocialButtonsProps = {
    providers: readonly SocialProvider[];
    onError: (message: string) => void;
    callbackUrl?: string;
    onInteract?: () => void;
};

export function SocialButtons({ providers, onError, callbackUrl, onInteract }: SocialButtonsProps) {
    const [pending, setPending] = useState<SocialProvider | null>(null);
    const next = safeCallbackUrl(callbackUrl);
    if (providers.length === 0) return null;

    async function signIn(provider: SocialProvider) {
        onInteract?.();
        setPending(provider);
        const { error } = await authClient.signIn.social({
            provider,
            callbackURL: next,
            errorCallbackURL: withNext("/login", next),
        });
        if (error) {
            setPending(null);
            onError(authErrorMessage(error));
        }
    }

    return (
        <div className="grid gap-2.5">
            {providers.map((provider) => {
                const { label, Icon } = PROVIDERS[provider];
                return (
                    <Button
                        key={provider}
                        type="button"
                        size="lg"
                        className="h-11 rounded-xl bg-white text-[0.95rem] font-medium text-neutral-900 shadow-[0_8px_24px_-12px_rgb(255_255_255/40%)] hover:bg-white/90"
                        disabled={pending !== null}
                        onClick={() => void signIn(provider)}
                    >
                        {pending === provider ? (
                            <Loader2Icon className="animate-spin" aria-hidden="true" />
                        ) : (
                            <Icon className="size-5" />
                        )}
                        {label}
                    </Button>
                );
            })}
            <div className="flex items-center gap-3 py-1 text-[0.7rem] tracking-[0.18em] text-muted-foreground uppercase">
                <span className="h-px flex-1 bg-linear-to-r from-transparent to-white/15" />
                or with email
                <span className="h-px flex-1 bg-linear-to-l from-transparent to-white/15" />
            </div>
        </div>
    );
}
