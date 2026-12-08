"use client";

import { cn } from "@/lib/utils";
import { GUIDE_GLOW, useGuide } from "./guide";
import { Button } from "@/components/ui/button";

function acceptLabel(asSource: boolean, pays: boolean) {
    if (asSource) return "Let it go";
    return pays ? "Accept and pay" : "Accept";
}

export function RespondActions({
    asSource,
    pays,
    onAccept,
    onVeto,
}: {
    asSource: boolean;
    pays: boolean;
    onAccept: () => void;
    onVeto: (() => void) | undefined;
}) {
    const guide = useGuide()?.intent;
    const guided = guide?.kind === "respond" ? (guide.vetoCardId ? "veto" : "accept") : null;
    return (
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <Button
                variant="outline"
                className={cn(
                    "h-9 rounded-xl border-white/20 bg-white/[0.04] px-3",
                    guided === "accept" && GUIDE_GLOW,
                    guided === "veto" && "opacity-50"
                )}
                onClick={onAccept}
            >
                {acceptLabel(asSource, pays)}
            </Button>
            {onVeto ? (
                <span className="relative">
                    {guided === "veto" ? (
                        <span
                            aria-hidden="true"
                            className="absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce rounded-full bg-gold px-2 py-0.5 text-[0.7rem] font-bold whitespace-nowrap text-black"
                        >
                            Tap here ↓
                        </span>
                    ) : null}
                    <Button
                        className={cn(
                            "h-9 rounded-xl bg-gold px-3 font-semibold text-[#1b1206] hover:bg-gold/90",
                            guided === "veto" && GUIDE_GLOW
                        )}
                        onClick={onVeto}
                    >
                        Play Veto
                    </Button>
                </span>
            ) : null}
        </div>
    );
}
