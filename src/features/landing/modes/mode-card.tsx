import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Route } from "next";
import { Badge } from "@/components/ui/badge";
import { AssetImage } from "@/components/asset-image";
import { ArrowRightIcon, type LucideIcon } from "lucide-react";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";

export type GameMode = {
    name: string;
    tag?: string | undefined;
    icon: LucideIcon;
    tint: string;
    image: string;
    body: string;
    href?: Route | undefined;
};

export function ModeCard({ mode }: { mode: GameMode }) {
    const Icon = mode.icon;

    return (
        <Card
            className={cn(
                "group relative h-full gap-0 overflow-hidden p-0 transition-shadow",
                mode.href &&
                    "hover:ring-gold/30 has-focus-visible:ring-2 has-focus-visible:ring-gold/60"
            )}
        >
            <div className="relative aspect-[16/9] min-h-40 overflow-hidden md:aspect-auto md:min-h-48 md:flex-1">
                <AssetImage
                    src={mode.image}
                    alt={`${mode.name} in Deal Empire`}
                    fill
                    sizes="(min-width: 1800px) 480px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover object-[center_25%] transition-transform duration-500 group-hover:scale-105"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-card via-card/40 to-transparent"
                />
                <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 tall:p-4">
                    <span className="grid size-9 place-items-center rounded-xl bg-black/60 ring-1 ring-white/10 backdrop-blur-md tall:size-11">
                        <Icon className={cn("size-5", mode.tint)} aria-hidden="true" />
                    </span>
                    {mode.tag ? (
                        <Badge variant="secondary" className="bg-black/60 backdrop-blur-md">
                            {mode.tag}
                        </Badge>
                    ) : null}
                </div>
            </div>
            <div className="grid gap-1 px-5 pt-4 pb-4 md:pt-1 tall:gap-1.5 tall:px-6 tall:pb-5">
                <CardTitle className="text-lg font-semibold tall:text-xl">
                    <h2>
                        {mode.href ? (
                            <Link
                                href={mode.href}
                                className="inline-flex items-center gap-1.5 outline-none after:absolute after:inset-0 after:content-['']"
                            >
                                {mode.name}
                                <ArrowRightIcon
                                    className="size-4 text-gold transition-transform group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </Link>
                        ) : (
                            mode.name
                        )}
                    </h2>
                </CardTitle>
                <CardDescription className="min-h-[3lh] leading-relaxed">
                    {mode.body}
                </CardDescription>
            </div>
        </Card>
    );
}
