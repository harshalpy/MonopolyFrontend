"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Suspense } from "react";
import { LEARN_LINKS } from "./nav-links";
import { LEARN_ICONS } from "./play-icons";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BookOpenIcon, ChevronDownIcon } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function InfoMenu() {
    return (
        <Suspense fallback={<InfoMenuView pathname={null} />}>
            <CurrentInfoMenu />
        </Suspense>
    );
}

function CurrentInfoMenu() {
    return <InfoMenuView pathname={usePathname()} />;
}

function InfoMenuView({ pathname }: { pathname: string | null }) {
    const inside = LEARN_LINKS.some((link) => link.href === pathname);
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className={cn(
                        "group gap-1.5 font-medium",
                        inside ? "bg-muted text-foreground" : "text-muted-foreground"
                    )}
                >
                    <BookOpenIcon className="size-4" aria-hidden="true" />
                    Learn
                    <ChevronDownIcon
                        className="size-3.5 opacity-70 transition-transform group-data-[state=open]:rotate-180"
                        aria-hidden="true"
                    />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                sideOffset={10}
                className="w-80 rounded-2xl border-gold/15 bg-popover/95 p-2 shadow-[0_24px_60px_rgb(0_0_0/45%)] backdrop-blur-xl"
            >
                <DropdownMenuLabel className="px-2.5 pt-1.5 pb-2 text-[0.6875rem] font-semibold tracking-[0.2em] text-gold uppercase">
                    Learn the game
                </DropdownMenuLabel>
                {LEARN_LINKS.map((link) => {
                    const Icon = LEARN_ICONS[link.href];
                    const active = pathname === link.href;
                    const descriptionId = `learn-menu-${link.href.slice(1)}`;
                    return (
                        <DropdownMenuItem
                            key={link.href}
                            asChild
                            className={cn(
                                "group/learn items-center gap-3 rounded-xl px-2.5 py-2.5",
                                active && "bg-gold/10"
                            )}
                        >
                            <Link
                                href={link.href}
                                aria-label={link.label}
                                aria-current={active ? "page" : undefined}
                                aria-describedby={descriptionId}
                            >
                                <span
                                    className={cn(
                                        "grid size-10 shrink-0 place-items-center rounded-xl ring-1 transition-colors",
                                        active
                                            ? "bg-gold/20 ring-gold/50"
                                            : "bg-gold/8 ring-gold/20 group-focus/learn:bg-gold/15 group-focus/learn:ring-gold/40"
                                    )}
                                >
                                    <Icon
                                        className="size-[1.125rem] text-gold"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="grid min-w-0 gap-0.5">
                                    <span className="text-sm font-semibold">{link.label}</span>
                                    <span
                                        id={descriptionId}
                                        className="truncate text-xs text-muted-foreground"
                                    >
                                        {link.description}
                                    </span>
                                </span>
                            </Link>
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
