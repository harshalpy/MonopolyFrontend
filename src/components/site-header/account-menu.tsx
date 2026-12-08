"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { UserIcon, LogOutIcon, SettingsIcon } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuContent,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

type AccountMenuProps = { layout: "bar" | "sheet"; onNavigate?: () => void };

const initials = (name: string) =>
    name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "?";

export function AccountMenu({ layout, onNavigate }: AccountMenuProps) {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const inSheet = layout === "sheet";

    async function signOut() {
        onNavigate?.();
        await authClient.signOut();
        router.push("/");
        router.refresh();
    }

    if (isPending) return <AuthSkeleton inSheet={inSheet} />;

    if (!session) {
        return (
            <div className={cn("gap-2", inSheet ? "grid" : "flex items-center")}>
                <Button
                    variant={inSheet ? "outline" : "ghost"}
                    size={inSheet ? "lg" : "default"}
                    asChild
                >
                    <Link href="/login" onClick={onNavigate}>
                        Log in
                    </Link>
                </Button>
                <Button size={inSheet ? "lg" : "default"} asChild>
                    <Link href="/signup" onClick={onNavigate}>
                        Sign up
                    </Link>
                </Button>
            </div>
        );
    }

    const { name, email, image } = session.user;
    const avatar = (
        <Avatar>
            {image ? <AvatarImage src={image} alt="" /> : null}
            <AvatarFallback className="bg-gold/15 text-gold">{initials(name)}</AvatarFallback>
        </Avatar>
    );

    if (inSheet) {
        return (
            <div className="grid gap-3">
                <div className="flex items-center gap-3">
                    {avatar}
                    <div className="min-w-0">
                        <p className="truncate font-medium">{name}</p>
                        <p className="truncate text-sm text-muted-foreground">{email}</p>
                    </div>
                </div>
                <Button variant="outline" size="lg" asChild>
                    <Link href="/profile" onClick={onNavigate}>
                        <UserIcon data-icon="inline-start" />
                        Profile
                    </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                    <Link href="/settings" onClick={onNavigate}>
                        <SettingsIcon data-icon="inline-start" />
                        Settings
                    </Link>
                </Button>
                <Button variant="outline" size="lg" onClick={() => void signOut()}>
                    <LogOutIcon data-icon="inline-start" />
                    Log out
                </Button>
            </div>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-10 gap-2 px-2" aria-label="Account menu">
                    {avatar}
                    <span className="hidden max-w-32 truncate xl:inline">{name}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="grid">
                    <span className="truncate font-medium text-foreground">{name}</span>
                    <span className="truncate font-normal">{email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href="/profile">
                        <UserIcon />
                        Profile
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/settings">
                        <SettingsIcon />
                        Settings
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void signOut()}>
                    <LogOutIcon />
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function AuthSkeleton({ inSheet }: { inSheet: boolean }) {
    const pill = "animate-pulse rounded-lg bg-white/[0.06]";
    if (inSheet)
        return (
            <div aria-hidden="true" className="grid gap-2">
                <span className={cn(pill, "h-9")} />
                <span className={cn(pill, "h-9")} />
            </div>
        );
    return (
        <div aria-hidden="true" className="flex items-center gap-2">
            <span className={cn(pill, "h-8 w-[3.875rem]")} />
            <span className={cn(pill, "h-8 w-[4.5rem]")} />
        </div>
    );
}
