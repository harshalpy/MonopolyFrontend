import { z } from "zod";

const playerSchema = z.object({
    seat: z.number(),
    playerId: z.string().nullable(),
    name: z.string(),
    isBot: z.boolean(),
    team: z.union([z.literal(0), z.literal(1)]).nullable(),
    won: z.boolean(),
    place: z.number(),
    netWorth: z.number(),
    completeSets: z.number(),
});

const summaryFields = {
    id: z.string(),
    roomCode: z.string(),
    kind: z.enum(["coinTable", "publicRoom", "privateRoom"]),
    teams: z.boolean(),
    winReason: z.enum(["goal", "timeUp"]),
    startedAt: z.string(),
    finishedAt: z.string(),
    durationSeconds: z.number(),
    turns: z.number(),
    you: z.object({ seat: z.number(), won: z.boolean(), place: z.number() }),
    coinTable: z.object({ entry: z.number(), net: z.number() }).nullable(),
};

const summarySchema = z.object({ ...summaryFields, players: z.array(playerSchema) });
export type MatchSummary = z.infer<typeof summarySchema>;

export const matchPageSchema = z.object({
    matches: z.array(summarySchema),
    nextBefore: z.string().nullable(),
});

const detailPlayerSchema = playerSchema.extend({
    bank: z.number(),
    steals: z.number(),
    vetoes: z.number(),
    collected: z.number(),
});
export type MatchDetailPlayer = z.infer<typeof detailPlayerSchema>;

export const matchDetailSchema = z.object({
    match: z.object({
        ...summaryFields,
        settings: z.object({
            timeLimit: z.enum(["10m", "15m", "untilWin"]).nullable(),
            turnSeconds: z.number().nullable(),
            setsToWin: z.number().nullable(),
            cashToWin: z.number().nullable(),
            teams: z.boolean(),
            visibility: z.enum(["public", "private"]),
        }),
        players: z.array(detailPlayerSchema),
    }),
});
export type MatchDetail = z.infer<typeof matchDetailSchema>["match"];

export const matchEventsSchema = z.object({
    events: z.array(
        z.object({
            seq: z.number(),
            at: z.string(),
            event: z.looseObject({ type: z.string() }),
        })
    ),
});
