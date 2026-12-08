"use client";

import { cn } from "@/lib/utils";
import { goalText } from "./puzzle-text";
import { Button } from "@/components/ui/button";
import { useState, type ReactNode } from "react";
import type { PuzzleSession } from "@/schemas/puzzles";
import { FLOATING_NOTICE } from "@/lib/floating-notice";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { TableScreen } from "@/features/game/table/table-screen";
import type { Intent, EngineEvent } from "@/features/game/game-types";
import { XIcon, TargetIcon, LightbulbIcon, CircleAlertIcon } from "lucide-react";

type PuzzleTableProps = {
    current: PuzzleSession;
    log: EngineEvent[];
    error: string | null;
    onIntent: (intent: Intent) => void;
    onDismissError: () => void;
    onExit: () => void;
    exitLabel: string;
    result: ReactNode;
    finish?: ReactNode;
};

export function PuzzleTable({
    current,
    log,
    error,
    onIntent,
    onDismissError,
    onExit,
    exitLabel,
    result,
    finish,
}: PuzzleTableProps) {
    const { puzzle, status } = current.session;
    const finished = finish !== undefined && status === "solved";
    const [shownHints, setShownHints] = useState(0);
    const header = (
        <header className="grid shrink-0 gap-2">
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-full border-white/10 bg-black/40"
                    onClick={onExit}
                >
                    <XIcon data-icon="inline-start" />
                    {exitLabel}
                </Button>
                <span className="font-semibold">{puzzle.title}</span>
                <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 font-semibold text-gold">
                    <TargetIcon className="size-4" aria-hidden="true" />
                    {goalText(puzzle.goal)}
                </span>
                {shownHints < puzzle.hints.length && status === "playing" ? (
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-full text-muted-foreground"
                        onClick={() => setShownHints((n) => n + 1)}
                    >
                        <LightbulbIcon data-icon="inline-start" />
                        {shownHints === 0 ? "Hint" : "Another hint"}
                    </Button>
                ) : null}
            </div>
            <p className="text-xs text-muted-foreground sm:text-sm">{puzzle.brief}</p>
            {puzzle.hints.slice(0, shownHints).map((hint) => (
                <p key={hint} className="flex items-center gap-2 text-sm text-gold">
                    <LightbulbIcon className="size-4 shrink-0" aria-hidden="true" />
                    {hint}
                </p>
            ))}
        </header>
    );
    return (
        <div className="relative">
            <TableScreen
                code={puzzle.title}
                game={finished ? { ...current.game, legal: [] } : current.game}
                log={log}
                onIntent={onIntent}
                onBack={onExit}
                header={header}
                corner={finished ? finish : null}
                guide={current.session.guide}
            />
            {error ? (
                <Alert variant="destructive" className={FLOATING_NOTICE}>
                    <CircleAlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                    <button
                        type="button"
                        aria-label="Dismiss"
                        className="absolute top-3 right-3"
                        onClick={onDismissError}
                    >
                        <XIcon className="size-4" />
                    </button>
                </Alert>
            ) : null}
            {status === "playing" || finished ? null : (
                <div className="absolute inset-0 z-40 grid place-items-center bg-black/55 px-4 backdrop-blur-sm">
                    <div
                        role="dialog"
                        aria-label={status === "solved" ? "Puzzle solved" : "Puzzle failed"}
                        className={cn(
                            "grid w-full max-w-md gap-4 rounded-3xl border bg-[#0b0b0b]/95 p-6 text-center shadow-[0_40px_120px_-30px_rgb(0_0_0/90%)]",
                            status === "solved" ? "border-gold/50" : "border-white/12"
                        )}
                    >
                        {result}
                    </div>
                </div>
            )}
        </div>
    );
}
