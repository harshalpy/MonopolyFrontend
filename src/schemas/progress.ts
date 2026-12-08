import { z } from "zod";

const achievementSchema = z.object({
    id: z.string(),
    group: z.enum(["growth", "collection", "social", "gameplay"]),
    name: z.string(),
    description: z.string(),
    value: z.number(),
    tier: z.number(),
    tiers: z.array(z.number()),
    coins: z.array(z.number()),
    hidden: z.boolean(),
});
export type Achievement = z.infer<typeof achievementSchema>;

const tierSchema = z.object({
    id: z.string(),
    name: z.string(),
    min: z.number(),
    coins: z.number(),
});

const rankSchema = z.object({
    trophies: z.number(),
    floor: z.number(),
    tier: tierSchema,
    next: tierSchema.nullable(),
});
export type Rank = z.infer<typeof rankSchema>;

export const progressSchema = z.object({
    progress: z.object({
        level: z.number(),
        xp: z.number(),
        floor: z.number(),
        next: z.number().nullable(),
        step: z.number().nullable(),
        maxLevel: z.number(),
        road: z.array(z.object({ level: z.number(), coins: z.number(), milestone: z.boolean() })),
        achievements: z.array(achievementSchema),
        pinned: z.array(z.string()),
        maxPins: z.number().int().nonnegative().default(0),
        rank: rankSchema,
    }),
});
export type Progress = z.infer<typeof progressSchema>["progress"];

const missionSchema = z.object({
    period: z.string(),
    slot: z.number(),
    id: z.string(),
    title: z.string(),
    progress: z.number(),
    target: z.number(),
    coins: z.number(),
    completed: z.boolean(),
    claimed: z.boolean(),
});
export type Mission = z.infer<typeof missionSchema>;

export const missionsSchema = z.object({
    missions: z.object({
        daily: z.array(missionSchema),
        weekly: z.array(missionSchema),
        rerollAvailable: z.boolean(),
        resetsAt: z.string(),
    }),
});
export type Missions = z.infer<typeof missionsSchema>["missions"];

export const claimSchema = z.object({ coins: z.number(), missions: missionsSchema.shape.missions });

export const profileSchema = z.object({
    profile: z.object({
        player: z.object({ id: z.string(), name: z.string(), image: z.string().nullable() }),
        level: z.number(),
        xp: z.number(),
        matches: z.number(),
        wins: z.number(),
        bestStreak: z.number(),
        biggestPot: z.number(),
        favouriteDistrict: z.string().nullable(),
        likes: z.number(),
        medals: z.array(
            z.object({ id: z.string(), name: z.string(), tier: z.number(), group: z.string() })
        ),
        achievementsEarned: z.number(),
        rank: rankSchema,
    }),
});
export type Profile = z.infer<typeof profileSchema>["profile"];

export const likesSchema = z.object({
    likes: z.object({ given: z.array(z.string()), remaining: z.number() }),
});
export type Likes = z.infer<typeof likesSchema>["likes"];
