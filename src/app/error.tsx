"use client";

import Link from "next/link";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";

export default function RouteError({ reset }: { error: Error; reset: () => void }) {
    return (
        <main className="grid flex-1 place-items-center px-6 py-16 text-center">
            <div role="alert" className="grid max-w-md gap-4">
                <p className="text-xs font-semibold tracking-[0.24em] text-gold uppercase">
                    Something went wrong
                </p>
                <h1 className="text-3xl font-semibold tracking-tight">
                    The table didn&apos;t load.
                </h1>
                <p className="text-muted-foreground">
                    The game server may be busy or restarting. Try again in a moment.
                </p>
                <div className="grid grid-cols-2 gap-3">
                    <Button className={PRIMARY_BUTTON} onClick={reset}>
                        <RotateCcwIcon data-icon="inline-start" /> Try again
                    </Button>
                    <Button asChild variant="outline" className="h-11 rounded-xl text-[0.95rem]">
                        <Link href="/">Home</Link>
                    </Button>
                </div>
            </div>
        </main>
    );
}
