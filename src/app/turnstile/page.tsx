"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// Window.turnstile is declared once in features/auth/turnstile.tsx.
declare global {
    interface Window {
        ReactNativeWebView?: { postMessage: (data: string) => void };
    }
}

type TurnstileApi = NonNullable<Window["turnstile"]>;

function post(payload: Record<string, unknown>) {
    const data = JSON.stringify({ source: "dealempire-turnstile", ...payload });
    window.ReactNativeWebView?.postMessage(data);
}

function loadApi(): Promise<TurnstileApi> {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    return new Promise((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
        if (existing) {
            existing.addEventListener("load", () =>
                window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile"))
            );
            return;
        }
        const script = document.createElement("script");
        script.src = SCRIPT;
        script.async = true;
        script.onload = () =>
            window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile"));
        script.onerror = () => reject(new Error("Couldn't load Turnstile"));
        document.head.append(script);
    });
}

function Widget() {
    const params = useSearchParams();
    const action = params.get("action") || "login";

    useEffect(() => {
        if (!SITE_KEY) {
            post({ token: null, failed: true });
            return;
        }
        const box = document.getElementById("widget");
        if (!box) return;
        let cancelled = false;
        loadApi()
            .then((api) => {
                if (cancelled) return;
                api.render(box, {
                    "sitekey": SITE_KEY,
                    action,
                    "theme": "dark",
                    "size": "flexible",
                    "callback": (token: string) => post({ token }),
                    "expired-callback": () => post({ token: null }),
                    "error-callback": () => post({ token: null, failed: true }),
                    "timeout-callback": () => post({ token: null, failed: true }),
                });
            })
            .catch(() => post({ token: null, failed: true }));
        return () => {
            cancelled = true;
        };
    }, [action]);

    return <div id="widget" style={{ width: "100%", minHeight: 65 }} />;
}

/** Minimal page the mobile WebView loads so Turnstile runs on a real https origin. */
export default function TurnstilePage() {
    return (
        <main
            style={{
                margin: 0,
                minHeight: "100vh",
                background: "transparent",
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-start",
                padding: 0,
            }}
        >
            <Suspense fallback={null}>
                <Widget />
            </Suspense>
        </main>
    );
}
