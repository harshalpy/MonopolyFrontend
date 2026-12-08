import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Security check",
    robots: { index: false, follow: false },
};

/** Bare shell for the in-app Turnstile WebView - no site chrome. */
export default function TurnstileLayout({ children }: { children: React.ReactNode }) {
    return children;
}
