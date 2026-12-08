"use client";

import { cn } from "@/lib/utils";
import { GUIDE_CARD_GLOW } from "./guide";
import { useShortcuts } from "./shortcuts";
import { SkipForwardIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GamePayload } from "../game-types";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";

export function useEndTurnKey(game: GamePayload, free: boolean, onEnd: () => void) {
    const { view } = game;
    const myTurn = view.turn.seat === view.you.seat && view.phase === "playing";
    const canEnd = free && myTurn && game.legal.some((i) => i.kind === "endTurn");
    useShortcuts((shortcut) => {
        if (shortcut.kind !== "endTurn" || !canEnd) return false;
        onEnd();
        return true;
    });
}

export function EndTurn({
    show,
    canAct,
    playsLeft,
    onEnd,
}: {
    show: boolean;
    canAct: boolean;
    playsLeft: number;
    onEnd: () => void;
}) {
    if (!show || !canAct) return null;
    return (
        <Button
            className={cn(
                PRIMARY_BUTTON,
                "h-8 w-auto shrink-0 gap-1.5 rounded-full px-4 text-sm",
                "max-sm:fixed max-sm:inset-x-4 max-sm:bottom-[max(1rem,env(safe-area-inset-bottom))] max-sm:z-40 max-sm:h-12 max-sm:text-base",
                playsLeft === 0 && GUIDE_CARD_GLOW
            )}
            aria-keyshortcuts="E"
            onClick={onEnd}
        >
            <SkipForwardIcon data-icon="inline-start" />
            End turn
            <kbd
                aria-hidden="true"
                className="ml-1 hidden rounded border border-current/30 px-1 font-mono text-[0.7rem] opacity-70 lg:inline"
            >
                E
            </kbd>
        </Button>
    );
}
