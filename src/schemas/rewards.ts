import { z } from "zod";

const rewardsSchema = z.object({
    day: z.string(),
    resetsAt: z.string(),
    login: z.object({ coins: z.number(), claimed: z.boolean() }),
    matches: z.object({
        played: z.number(),
        milestones: z.array(
            z.object({
                matches: z.number(),
                coins: z.number(),
                claimed: z.boolean(),
                ready: z.boolean(),
            })
        ),
    }),
    ready: z.number(),
});
export type DailyRewards = z.infer<typeof rewardsSchema>;

export const dailyRewardsSchema = z.object({ rewards: rewardsSchema });
export const rewardClaimSchema = z.object({ coins: z.number(), rewards: rewardsSchema });
