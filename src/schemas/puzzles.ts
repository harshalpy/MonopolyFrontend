import { z } from "zod";
import type { Intent, GamePayload } from "@/features/game/game-types";

const goalSchema = z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("win") }),
    z.object({ kind: z.literal("collect"), amount: z.number() }),
    z.object({ kind: z.literal("completeSets"), count: z.number() }),
    z.object({ kind: z.literal("bank"), amount: z.number() }),
    z.object({ kind: z.literal("steal") }),
]);
export type PuzzleGoal = z.infer<typeof goalSchema>;

const puzzleSchema = z.object({
    id: z.string(),
    kind: z.enum(["tutorial", "daily"]),
    title: z.string(),
    brief: z.string(),
    goal: goalSchema,
    hints: z.array(z.string()),
});
export type PuzzleInfo = z.infer<typeof puzzleSchema>;

export const lessonsSchema = z.object({ lessons: z.array(puzzleSchema) });

const rewardSchema = z.object({
    base: z.number(),
    speed: z.number(),
    streak: z.number(),
    shield: z.boolean(),
    streakDay: z.number(),
    coins: z.number(),
});

const streakSchema = z.object({
    current: z.number(),
    solvedToday: z.boolean(),
    timeline: z.array(
        z.object({
            day: z.number(),
            coins: z.number(),
            shield: z.boolean(),
            status: z.enum(["claimed", "earned", "today", "upcoming"]),
        })
    ),
});
export type DailyStreak = z.infer<typeof streakSchema>;

const dailySchema = z.object({
    daily: z.object({
        day: z.string(),
        number: z.number(),
        resetsAt: z.string(),
        puzzle: puzzleSchema,
        attempts: z.object({ used: z.number(), max: z.number() }),
        solved: z.boolean(),
        solvedAttempt: z.number().nullable(),
        solvedMs: z.number().nullable(),
        line: z.array(z.string()).nullable(),
        rewards: z.object({
            attempts: z.array(z.number()),
            speedBonus: z.number(),
            fullSpeedSeconds: z.number(),
            noSpeedSeconds: z.number(),
        }),
        streak: streakSchema,
        coinsEarned: z.number().nullable(),
        reward: rewardSchema.nullable(),
    }),
});
export type DailyStatus = z.infer<typeof dailySchema>["daily"];

const boardEntrySchema = z.object({
    rank: z.number(),
    name: z.string(),
    image: z.string().nullable(),
    attempts: z.number(),
    ms: z.number(),
    coins: z.number(),
    you: z.boolean(),
});

const leaderboardSchema = z.object({
    day: z.string(),
    solvers: z.number(),
    entries: z.array(boardEntrySchema),
    me: boardEntrySchema.nullable(),
});
export type Leaderboard = z.infer<typeof leaderboardSchema>;
export type LeaderboardEntry = Leaderboard["entries"][number];

export const dailyHubSchema = z.object({
    daily: dailySchema.shape.daily,
    leaderboard: leaderboardSchema,
});

const gameSchema = z.custom<GamePayload>(
    (value) =>
        typeof value === "object" &&
        value !== null &&
        (value as { type?: unknown }).type === "game.state"
);

export const puzzleSessionSchema = z.object({
    session: z.object({
        id: z.string(),
        status: z.enum(["playing", "solved", "failed"]),
        attempt: z.number().nullable(),
        moves: z.array(z.string()),
        puzzle: puzzleSchema,
        reward: rewardSchema.nullable(),
        guide: z
            .object({
                intent: z.custom<Intent>(
                    (value) => typeof value === "object" && value !== null && "kind" in value
                ),
                say: z.string(),
                step: z.number(),
                steps: z.number(),
            })
            .nullable(),
    }),
    game: gameSchema,
});
export type PuzzleSession = z.infer<typeof puzzleSessionSchema>;
