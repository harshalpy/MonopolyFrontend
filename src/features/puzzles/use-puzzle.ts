"use client";

import { useState } from "react";
import type { PuzzleSession } from "@/schemas/puzzles";
import type { Intent, EngineEvent } from "@/features/game/game-types";
import { startPuzzle, puzzleIntent, type PuzzleStart } from "@/lib/api/puzzles";

const LOG_SIZE = 40;

interface PuzzleState {
    current: PuzzleSession | null;
    log: EngineEvent[];
    error: string | null;
    busy: boolean;
}

const EMPTY: PuzzleState = { current: null, log: [], error: null, busy: false };
const message = (error: unknown) =>
    error instanceof Error ? error.message : "Something went wrong";

export function usePuzzle() {
    const [state, setState] = useState<PuzzleState>(EMPTY);

    async function start(input: PuzzleStart) {
        setState({ ...EMPTY, busy: true });
        try {
            const current = await startPuzzle(input);
            setState({ ...EMPTY, current });
            return current;
        } catch (error) {
            setState({ ...EMPTY, error: message(error) });
            return null;
        }
    }

    async function play(intent: Intent) {
        const id = state.current?.session.id;
        if (!id || state.busy) return null;
        setState((s) => ({ ...s, busy: true, error: null }));
        try {
            const current = await puzzleIntent(id, intent);
            setState((s) => ({
                current,
                log: [...s.log, ...current.game.events].slice(-LOG_SIZE),
                error: null,
                busy: false,
            }));
            return current;
        } catch (error) {
            setState((s) => ({ ...s, busy: false, error: message(error) }));
            return null;
        }
    }

    return {
        ...state,
        start,
        play,
        clearError: () => setState((s) => ({ ...s, error: null })),
        reset: () => setState(EMPTY),
    };
}
