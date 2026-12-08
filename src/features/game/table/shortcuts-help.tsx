"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { KeyboardIcon } from "lucide-react";
import { useShortcuts, SHORTCUT_HELP } from "./shortcuts";
import {
    Popover,
    PopoverTitle,
    PopoverHeader,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

export function ShortcutsHelp({ className }: { className?: string }) {
    const [open, setOpen] = useState(false);
    useShortcuts((shortcut) => {
        if (shortcut.kind !== "help") return false;
        setOpen(true);
        return true;
    });
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label="Keyboard shortcuts"
                    aria-keyshortcuts="?"
                    className={cn(
                        "inline-flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 text-sm font-semibold text-muted-foreground transition hover:border-gold/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none",
                        className
                    )}
                >
                    <KeyboardIcon className="size-4" aria-hidden="true" />?
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                className="w-80 border border-white/10 bg-[#0b0b0b]/95 p-4 backdrop-blur-xl"
            >
                <PopoverHeader>
                    <PopoverTitle className="text-base font-semibold">
                        Keyboard shortcuts
                    </PopoverTitle>
                </PopoverHeader>
                <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-sm">
                    {SHORTCUT_HELP.map(({ keys, label }) => (
                        <div key={keys} className="contents">
                            <dt>
                                <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] px-1.5 font-mono text-xs text-foreground">
                                    {keys}
                                </kbd>
                            </dt>
                            <dd className="text-muted-foreground">{label}</dd>
                        </div>
                    ))}
                </dl>
            </PopoverContent>
        </Popover>
    );
}
