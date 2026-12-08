"use client";

import { cn } from "@/lib/utils";
import type { Intent } from "../game-types";
import { useContext, createContext } from "react";
import { ArrowDownIcon, GraduationCapIcon } from "lucide-react";

export interface Guide {
    intent: Intent;
    say: string;
    step: number;
    steps: number;
}

const GuideContext = createContext<Guide | null>(null);

export const GuideProvider = GuideContext.Provider;

export const useGuide = () => useContext(GuideContext);

const keyOf = (intent: Intent) =>
    JSON.stringify(
        Object.entries(intent)
            .filter(
                ([, value]) => value !== undefined && !(Array.isArray(value) && value.length === 0)
            )
            .sort(([a], [b]) => a.localeCompare(b))
    );

export const sameIntent = (a: Intent, b: Intent) => keyOf(a) === keyOf(b);

export const guidesCard = (guide: Guide | null, cardId: string) =>
    guide !== null && "cardId" in guide.intent && guide.intent.cardId === cardId;

export function guideState(guide: Guide | null, matches: (guide: Guide) => boolean) {
    if (!guide) return null;
    return matches(guide) ? "on" : "off";
}

export const GUIDE_GLOW =
    "shadow-[inset_0_0_0_2px_rgb(232_182_90/90%),0_0_0_5px_rgb(232_182_90/16%),0_0_32px_rgb(232_182_90/45%)]";

export const GUIDE_CARD_GLOW = "animate-guide-glow";

export function GuidePointer({
    label = "Tap here",
    className,
}: {
    label?: string;
    className?: string;
}) {
    return (
        <span
            aria-hidden="true"
            data-guide-pointer
            className={cn(
                "pointer-events-none absolute left-1/2 z-40 flex -translate-x-1/2 animate-bounce flex-col items-center",
                className
            )}
        >
            <span className="rounded-full bg-gold px-4 py-1.5 text-sm font-bold whitespace-nowrap text-black shadow-[0_8px_24px_rgb(0_0_0/60%)]">
                {label}
            </span>
            <ArrowDownIcon
                className="size-8 text-gold drop-shadow-[0_2px_6px_rgb(0_0_0/80%)]"
                strokeWidth={3}
            />
        </span>
    );
}

export function GuideBadge() {
    return (
        <span
            aria-hidden="true"
            className="shrink-0 animate-pulse rounded-full bg-gold px-2 py-0.5 text-[0.7rem] font-bold text-black"
        >
            Tap this
        </span>
    );
}

export function GuideCoach({ guide }: { guide: Guide }) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="mx-auto flex w-full max-w-2xl items-center gap-4 rounded-2xl border border-gold/50 bg-[linear-gradient(135deg,rgb(232_182_90/18%),rgb(232_182_90/6%))] px-5 py-4 shadow-[0_0_40px_-12px_rgb(232_182_90/60%)] backdrop-blur-md"
        >
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gold text-black shadow-[0_0_20px_rgb(232_182_90/50%)]">
                <GraduationCapIcon className="size-6" aria-hidden="true" />
            </span>
            <p className="grid min-w-0 flex-1 gap-1">
                <span className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                    {guide.steps > 1 ? `Coach · Step ${guide.step} of ${guide.steps}` : "Coach"}
                </span>
                <span className="text-base font-semibold sm:text-lg">{guide.say}</span>
            </p>
        </div>
    );
}
