"use client";

import { useState } from "react";
import { NavLink } from "./nav-link";
import { MenuIcon } from "lucide-react";
import { GetAppLink } from "./get-app-link";
import { AccountMenu } from "./account-menu";
import { Button } from "@/components/ui/button";
import { PLAY_LINKS, LEARN_LINKS } from "./nav-links";
import { Separator } from "@/components/ui/separator";
import { PLAY_ICONS, LEARN_ICONS } from "./play-icons";
import { WalletChip } from "@/features/account/wallet-chip";
import { DailyRewardsButton } from "@/features/account/daily-rewards";
import {
    Sheet,
    SheetTitle,
    SheetHeader,
    SheetContent,
    SheetTrigger,
    SheetDescription,
} from "@/components/ui/sheet";

export function MobileMenu() {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    variant="outline"
                    size="icon-lg"
                    className="-mr-1 size-11 lg:hidden"
                    aria-label="Open menu"
                >
                    <MenuIcon />
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
                <SheetHeader>
                    <SheetTitle>Deal Empire</SheetTitle>
                    <SheetDescription>The property card game.</SheetDescription>
                </SheetHeader>
                <div className="flex flex-wrap items-center gap-2 px-4">
                    <WalletChip />
                    <DailyRewardsButton />
                    <GetAppLink onNavigate={close} />
                </div>
                <nav aria-label="Mobile" className="grid gap-4 px-2">
                    <div className="grid gap-1">
                        <p className="px-3 text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                            Play
                        </p>
                        <ul className="grid">
                            {PLAY_LINKS.map((link) => {
                                const Icon = PLAY_ICONS[link.href];
                                return (
                                    <li key={link.href}>
                                        <NavLink
                                            href={link.href}
                                            size="lg"
                                            className="h-11 w-full justify-start gap-2.5 text-base"
                                            onNavigate={close}
                                        >
                                            <Icon className="size-4 text-gold" aria-hidden="true" />
                                            {link.label}
                                        </NavLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                    <div className="grid gap-1">
                        <p className="px-3 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                            Learn
                        </p>
                        <ul className="grid">
                            {LEARN_LINKS.map((link) => {
                                const Icon = LEARN_ICONS[link.href];
                                return (
                                    <li key={link.href}>
                                        <NavLink
                                            href={link.href}
                                            size="lg"
                                            className="h-11 w-full justify-start gap-2.5 text-base"
                                            onNavigate={close}
                                        >
                                            <Icon
                                                className="size-4 text-gold/80"
                                                aria-hidden="true"
                                            />
                                            {link.label}
                                        </NavLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </nav>
                <Separator />
                <div className="px-4">
                    <AccountMenu layout="sheet" onNavigate={close} />
                </div>
            </SheetContent>
        </Sheet>
    );
}
