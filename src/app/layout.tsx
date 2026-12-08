import { cn } from "@/lib/utils";
import { Suspense } from "react";
import { Geist } from "next/font/google";
import type { Metadata, Viewport } from "next";
import { AdBoundary } from "@/components/ad-boundary";
import { SiteFooter } from "@/components/site-footer";
import { SiteAnalytics } from "@/components/site-analytics";
import { SITE, HOME_TITLE, shareMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header/site-header";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

export const metadata: Metadata = {
    metadataBase: new URL(SITE.url),
    title: { default: HOME_TITLE, template: `%s · ${SITE.name}` },
    description: SITE.description,
    applicationName: SITE.name,
    keywords: [...SITE.keywords],
    authors: [{ name: SITE.name, url: SITE.url }],
    creator: SITE.name,
    publisher: SITE.name,
    category: "games",
    ...shareMetadata({ title: HOME_TITLE, description: SITE.description }),
    robots: {
        index: true,
        follow: true,
        googleBot: {
            "index": true,
            "follow": true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },
    appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: SITE.themeColor, colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={cn("dark font-sans", geist.variable)}>
            <body className="flex min-h-dvh flex-col">
                <SiteHeader />
                <div className="flex flex-1 flex-col">{children}</div>
                <SiteFooter />
                <SiteAnalytics />
                <Suspense fallback={null}>
                    <AdBoundary />
                </Suspense>
            </body>
        </html>
    );
}
