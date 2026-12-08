import { pageMetadata } from "@/lib/seo";
import { PageShell } from "@/components/page-shell";
import { GetTheApp } from "@/features/landing/get-the-app/get-the-app";

export const metadata = pageMetadata({
    title: "Monopoly Deal app for iOS and Android",
    description:
        "Play Monopoly Deal–style Deal Empire on iPhone and Android, with cross-play vs the free browser game and one account for Coins, wins, and friends.",
    path: "/get-the-app",
});

export default function GetTheAppPage() {
    return (
        <PageShell align="top">
            <GetTheApp />
        </PageShell>
    );
}
