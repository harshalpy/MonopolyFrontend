import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { AssetImage } from "@/components/asset-image";
import { AuthArt, type AuthArtwork } from "./auth-art";

type AuthCardProps = {
    title: string;
    lead: string;
    eyebrow?: string;
    children: ReactNode;
    footer?: ReactNode;
    art?: AuthArtwork;
};

export function AuthCard({ title, lead, eyebrow, children, footer, art }: AuthCardProps) {
    return (
        <main className="relative isolate grid flex-1 place-items-center overflow-hidden px-5 py-6 tall:py-10">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(232_182_90/14%),transparent_70%),radial-gradient(ellipse_50%_40%_at_85%_100%,rgb(79_174_138/8%),transparent_70%)]"
            />
            <div aria-hidden="true" className="felt-texture absolute inset-0 -z-10 opacity-25" />
            <div
                className={cn(
                    "relative w-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0b0b0b]/85 shadow-[0_40px_120px_-30px_rgb(0_0_0/90%),0_0_0_1px_rgb(232_182_90/6%)] backdrop-blur-xl",
                    art ? "grid max-w-5xl md:grid-cols-[1.05fr_1fr]" : "max-w-md"
                )}
            >
                <div
                    aria-hidden="true"
                    className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-gold/50 to-transparent"
                />
                <section className="relative flex min-w-0 flex-col justify-center px-5 py-7 sm:px-10 tall:py-10 [&_iframe]:max-w-full">
                    <header className="grid gap-2">
                        {art ? null : (
                            <AssetImage
                                src="/brand/logo-mark.png"
                                alt="Deal Empire"
                                width={44}
                                height={44}
                                className="mb-2 rounded-xl ring-1 ring-gold/30"
                            />
                        )}
                        {eyebrow ? (
                            <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">
                                {eyebrow}
                            </p>
                        ) : null}
                        <h1 className="text-[1.7rem] leading-tight font-semibold tracking-tight">
                            {title}
                        </h1>
                        <p className="text-sm leading-relaxed text-muted-foreground">{lead}</p>
                    </header>
                    <div className="mt-6">{children}</div>
                    {footer}
                </section>
                {art ? <AuthArt {...art} /> : null}
            </div>
        </main>
    );
}
