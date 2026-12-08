"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { goalText } from "./puzzle-text";
import { usePuzzle } from "./use-puzzle";
import { PuzzleFrame } from "./puzzle-frame";
import { PuzzleTable } from "./puzzle-table";
import { Button } from "@/components/ui/button";
import type { PuzzleInfo } from "@/schemas/puzzles";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import { useSyncExternalStore, type ReactNode } from "react";
import { GUIDE_GLOW, GUIDE_CARD_GLOW } from "@/features/game/table/guide";
import { CheckIcon, Loader2Icon, ArrowRightIcon, GraduationCapIcon } from "lucide-react";

const DONE_KEY = "dealempire:lessons-done";
const listeners = new Set<() => void>();

function readDone() {
    try {
        return localStorage.getItem(DONE_KEY) ?? "[]";
    } catch {
        return "[]";
    }
}

function markDone(id: string) {
    const done = new Set(JSON.parse(readDone()) as string[]);
    done.add(id);
    try {
        localStorage.setItem(DONE_KEY, JSON.stringify([...done]));
    } catch {}
    for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

function LessonFinish({ next, onNext }: { next: string | null; onNext: () => void }) {
    return (
        <>
            <span
                role="status"
                className="hidden h-8 items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-3 text-sm font-semibold text-success sm:inline-flex"
            >
                <CheckIcon className="size-4" strokeWidth={3} aria-hidden="true" />
                Lesson complete
            </span>
            {next ? (
                <Button
                    size="sm"
                    className={cn(
                        PRIMARY_BUTTON,
                        "h-8 w-auto rounded-full px-4",
                        GUIDE_GLOW,
                        GUIDE_CARD_GLOW
                    )}
                    onClick={onNext}
                >
                    Next lesson <ArrowRightIcon data-icon="inline-end" />
                </Button>
            ) : (
                <Button
                    size="sm"
                    className={cn(
                        PRIMARY_BUTTON,
                        "h-8 w-auto rounded-full px-4",
                        GUIDE_GLOW,
                        GUIDE_CARD_GLOW
                    )}
                    asChild
                >
                    <Link href="/play">
                        Play a match <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                </Button>
            )}
        </>
    );
}

export function LearnHub({ lessons, intro }: { lessons: PuzzleInfo[]; intro: ReactNode }) {
    const puzzle = usePuzzle();
    const done = new Set(
        JSON.parse(useSyncExternalStore(subscribe, readDone, () => "[]")) as string[]
    );
    const { current } = puzzle;

    if (current) {
        const index = lessons.findIndex((l) => l.id === current.session.puzzle.id);
        const next = lessons[index + 1];
        return (
            <PuzzleTable
                key={current.session.id}
                current={current}
                log={puzzle.log}
                error={puzzle.error}
                onIntent={(intent) =>
                    void puzzle.play(intent).then((after) => {
                        if (after?.session.status === "solved") markDone(after.session.puzzle.id);
                    })
                }
                onDismissError={puzzle.clearError}
                onExit={puzzle.reset}
                exitLabel="Lessons"
                finish={
                    <LessonFinish
                        next={next?.title ?? null}
                        onNext={() => {
                            if (next) void puzzle.start({ kind: "tutorial", lessonId: next.id });
                        }}
                    />
                }
                result={
                    <>
                        <h2 className="text-2xl font-semibold">Not quite</h2>
                        <p className="text-sm text-muted-foreground">
                            Your turn ended before the goal. Try the lesson again.
                        </p>
                        <div className="grid gap-2">
                            <Button
                                size="lg"
                                className={PRIMARY_BUTTON}
                                onClick={() =>
                                    void puzzle.start({
                                        kind: "tutorial",
                                        lessonId: current.session.puzzle.id,
                                    })
                                }
                            >
                                Try again
                            </Button>
                            <Button variant="ghost" onClick={puzzle.reset}>
                                All lessons
                            </Button>
                        </div>
                    </>
                }
            />
        );
    }

    return (
        <PuzzleFrame intro={intro}>
            <ol className="mx-auto grid w-full max-w-3xl gap-3">
                {puzzle.error ? (
                    <p role="alert" className="text-center text-sm text-destructive">
                        {puzzle.error}
                    </p>
                ) : null}
                {lessons.map((lesson, index) => {
                    const finished = done.has(lesson.id);
                    return (
                        <li key={lesson.id}>
                            <button
                                type="button"
                                disabled={puzzle.busy}
                                onClick={() =>
                                    void puzzle.start({ kind: "tutorial", lessonId: lesson.id })
                                }
                                className={cn(
                                    "flex w-full items-center gap-4 rounded-2xl border bg-[#0b0b0b]/80 p-4 text-left transition-colors hover:border-gold/50 disabled:opacity-60",
                                    finished ? "border-success/40" : "border-white/10"
                                )}
                            >
                                <span
                                    className={cn(
                                        "grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold",
                                        finished ? "bg-success text-black" : "bg-gold/15 text-gold"
                                    )}
                                >
                                    {finished ? <CheckIcon className="size-5" /> : index + 1}
                                </span>
                                <span className="grid min-w-0 flex-1 gap-0.5">
                                    <span className="font-semibold">{lesson.title}</span>
                                    <span className="text-sm text-muted-foreground">
                                        {goalText(lesson.goal)}
                                    </span>
                                </span>
                                {puzzle.busy ? (
                                    <Loader2Icon className="size-5 animate-spin text-gold" />
                                ) : (
                                    <GraduationCapIcon className="size-5 text-muted-foreground" />
                                )}
                            </button>
                        </li>
                    );
                })}
            </ol>
        </PuzzleFrame>
    );
}
