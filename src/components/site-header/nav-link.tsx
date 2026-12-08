"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { NavHref } from "./nav-links";
import { Button } from "@/components/ui/button";
import { Suspense, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

type NavLinkProps = {
    href: NavHref;
    children: ReactNode;
    className?: string;
    size?: "default" | "lg";
    onNavigate?: () => void;
};

export function NavLink(props: NavLinkProps) {
    return (
        <Suspense fallback={<NavLinkView {...props} active={false} />}>
            <CurrentNavLink {...props} />
        </Suspense>
    );
}

function CurrentNavLink(props: NavLinkProps) {
    return <NavLinkView {...props} active={usePathname() === props.href} />;
}

function NavLinkView({
    href,
    children,
    className,
    size = "default",
    onNavigate,
    active,
}: NavLinkProps & { active: boolean }) {
    const router = useRouter();
    return (
        <Button
            variant="ghost"
            size={size}
            asChild
            className={cn(active ? "bg-muted text-foreground" : "text-muted-foreground", className)}
        >
            <Link
                href={href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                    if (!onNavigate) return;
                    event.preventDefault();
                    router.push(href);
                    window.setTimeout(onNavigate, 0);
                }}
            >
                {children}
            </Link>
        </Button>
    );
}
