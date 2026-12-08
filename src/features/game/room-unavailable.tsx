"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { CircleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";

const UNAVAILABLE = "That room isn't available. Check the code and try again.";

export function RoomUnavailable({ code, message }: { code: string; message?: string | null }) {
    return (
        <section
            aria-labelledby="room-unavailable"
            className="mx-auto grid w-full max-w-md gap-5 rounded-[1.75rem] border border-white/10 bg-[#0b0b0b]/90 p-6 text-left sm:p-7"
        >
            <div className="grid gap-1.5">
                <p className="text-[0.7rem] font-semibold tracking-[0.28em] text-gold uppercase">
                    Room {code}
                </p>
                <h1 id="room-unavailable" className="text-2xl font-semibold tracking-tight">
                    Can&apos;t join this room
                </h1>
            </div>
            <p role="alert" className="flex items-start gap-2 text-sm text-muted-foreground">
                <CircleAlertIcon className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden="true" />
                {message ?? UNAVAILABLE}
            </p>
            <Button size="lg" className={cn(PRIMARY_BUTTON, "h-12")} asChild>
                <Link href="/play">Back to Play</Link>
            </Button>
        </section>
    );
}
