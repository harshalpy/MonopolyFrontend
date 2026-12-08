"use client";

import { useRef, useState, useEffect } from "react";

interface TurnstileApi {
    render: (element: HTMLElement, options: Record<string, unknown>) => string;
    reset: (widgetId: string) => void;
    remove: (widgetId: string) => void;
}

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile() {
    loading ??= new Promise<TurnstileApi>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () =>
            window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile"));
        script.onerror = () => {
            loading = null;
            reject(new Error("Couldn't load the security check"));
        };
        document.head.append(script);
    });
    return loading;
}

export function useCaptcha() {
    const [token, setToken] = useState<string | null>(null);
    const [round, setRound] = useState(0);
    return {
        enabled: SITE_KEY !== "",
        ready: SITE_KEY === "" || token !== null,
        token,
        round,
        setToken,
        headers: token ? { "x-captcha-response": token } : undefined,
        reset: () => {
            setToken(null);
            setRound((n) => n + 1);
        },
    };
}

type TurnstileProps = {
    round: number;
    onToken: (token: string | null) => void;
    action: string;
    /** When true, don't load the script / widget until `active` is set. */
    defer?: boolean;
    active?: boolean;
};

export function Turnstile({
    round,
    onToken,
    action,
    defer = false,
    active = true,
}: TurnstileProps) {
    const box = useRef<HTMLDivElement>(null);
    const [failed, setFailed] = useState(false);
    const latest = useRef(onToken);
    const shouldRender = !defer || active;

    useEffect(() => {
        latest.current = onToken;
    }, [onToken]);

    useEffect(() => {
        const element = box.current;
        if (!SITE_KEY || !element || !shouldRender) return;
        let widgetId: string | null = null;
        let live = true;
        loadTurnstile()
            .then((api) => {
                if (!live) return;
                widgetId = api.render(element, {
                    "sitekey": SITE_KEY,
                    action,
                    "theme": "dark",
                    "size": "flexible",
                    "callback": (token: string) => latest.current(token),
                    "expired-callback": () => latest.current(null),
                    "error-callback": () => latest.current(null),
                });
            })
            .catch(() => {
                if (live) setFailed(true);
            });
        return () => {
            live = false;
            if (widgetId) window.turnstile?.remove(widgetId);
        };
    }, [round, action, shouldRender]);

    if (!SITE_KEY) return null;
    if (!shouldRender) return null;
    return (
        <div className="grid gap-1">
            <div ref={box} data-turnstile className="min-h-[65px]" />
            {failed ? (
                <p role="alert" className="text-xs text-destructive">
                    Couldn&apos;t load the security check. Check your connection and reload.
                </p>
            ) : null}
        </div>
    );
}
