import { z } from "zod";

export const statsSchema = z.object({
    stats: z.object({
        matches: z.number(),
        wins: z.number(),
        currentStreak: z.number(),
        bestStreak: z.number(),
        setsCompleted: z.number(),
        bestNetWorth: z.number(),
        steals: z.number(),
        vetoes: z.number(),
        collected: z.number(),
        recent: z.array(
            z.object({
                matchId: z.string(),
                endedAt: z.string(),
                won: z.boolean(),
                netWorth: z.number(),
                completeSets: z.number(),
                players: z.number(),
                reason: z.string(),
            })
        ),
    }),
});
export type PlayerStats = z.infer<typeof statsSchema>["stats"];

export const walletSchema = z.object({
    wallet: z.object({
        coins: z.number(),
        shields: z.number(),
        comeback: z
            .object({ available: z.boolean(), coins: z.number(), below: z.number() })
            .optional(),
    }),
});
export type Wallet = z.infer<typeof walletSchema>["wallet"];
