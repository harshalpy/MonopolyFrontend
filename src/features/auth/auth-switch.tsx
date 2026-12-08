"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { withNext, safeCallbackUrl } from "./auth-next";

type AuthSwitchProps = {
    prompt: string;
    label: string;
    href: "/login" | "/signup";
};

export function AuthSwitch({ prompt, label, href }: AuthSwitchProps) {
    const next = safeCallbackUrl(useSearchParams().get("next"));
    return (
        <p className="mt-6 text-center text-sm text-muted-foreground">
            {prompt}{" "}
            <Link
                href={withNext(href, next)}
                className="-mx-1 -my-3 inline-block px-1 py-3 font-semibold text-gold underline-offset-4 hover:underline"
            >
                {label}
            </Link>
        </p>
    );
}
