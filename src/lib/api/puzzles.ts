import { call } from "./client";
import type { Intent } from "@/features/game/game-types";
import { dailyHubSchema, puzzleSessionSchema } from "@/schemas/puzzles";

export const getDailyHub = () => call("/api/v1/daily/hub", dailyHubSchema);

export type PuzzleStart = { kind: "tutorial"; lessonId: string } | { kind: "daily" };

export const startPuzzle = (input: PuzzleStart) =>
    call("/api/v1/puzzles", puzzleSessionSchema, input);

export const puzzleIntent = (sessionId: string, intent: Intent) =>
    call(`/api/v1/puzzles/${encodeURIComponent(sessionId)}/intent`, puzzleSessionSchema, {
        intent,
    });
