import Link from "next/link";
import { NavLink } from "./nav-link";
import { InfoMenu } from "./info-menu";
import { HeaderBar } from "./header-bar";
import { PLAY_LINKS } from "./nav-links";
import { PLAY_ICONS } from "./play-icons";
import { MobileMenu } from "./mobile-menu";
import { GetAppLink } from "./get-app-link";
import { AccountMenu } from "./account-menu";
import { AssetImage } from "@/components/asset-image";
import { WalletChip } from "@/features/account/wallet-chip";
import { VerifyEmailNotice } from "@/features/account/verify-email";
import { DailyRewardsButton } from "@/features/account/daily-rewards";

export function SiteHeader() {
    return (
        <header className="sticky top-0 z-40 border-b bg-background/75 backdrop-blur-xl supports-backdrop-filter:bg-background/60">
            <HeaderBar>
                <Link
                    href="/"
                    className="-ml-1 flex h-11 shrink-0 items-center gap-2.5 rounded-lg px-1 outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
                >
                    <AssetImage
                        src="/brand/logo-mark.png"
                        alt="Deal Empire"
                        width={32}
                        height={32}
                        className="rounded-lg shadow-[0_0_18px_rgb(232_182_90/25%)] ring-1 ring-gold/30"
                    />
                    <span
                        aria-hidden="true"
                        className="text-sm font-semibold tracking-[0.22em] uppercase lg:max-xl:sr-only"
                    >
                        Deal Empire
                    </span>
                </Link>
                <nav aria-label="Main" className="hidden min-w-0 flex-1 items-center lg:flex">
                    <ul className="flex items-center gap-1">
                        {PLAY_LINKS.map((link) => {
                            const Icon = PLAY_ICONS[link.href];
                            return (
                                <li key={link.href}>
                                    <NavLink href={link.href} className="gap-1.5 font-medium">
                                        <Icon className="size-4 text-gold" aria-hidden="true" />
                                        {link.label}
                                    </NavLink>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="ml-auto">
                        <InfoMenu />
                    </div>
                </nav>
                <div className="ml-auto flex shrink-0 items-center gap-2.5 lg:ml-0">
                    <div className="hidden items-center gap-2.5 lg:flex">
                        <GetAppLink compact />
                        <DailyRewardsButton />
                        <WalletChip />
                        <AccountMenu layout="bar" />
                    </div>
                    <MobileMenu />
                </div>
            </HeaderBar>
            <VerifyEmailNotice />
        </header>
    );
}
