import { z } from "zod";

const districtSchema = z.object({
    id: z.string(),
    name: z.string(),
    rent: z.array(z.number()),
    value: z.number(),
    upgradable: z.boolean(),
    color: z.string(),
    group: z.string(),
});

const cardSchema = z.object({
    id: z.string(),
    type: z.enum(["money", "property", "wild", "action", "rent"]),
    name: z.string(),
    value: z.number(),
    art: z.string(),
    district: z.string().optional(),
    districts: z.union([z.array(z.string()), z.literal("any")]).optional(),
    action: z.string().optional(),
});

export const catalogueSchema = z.object({
    districts: z.array(districtSchema),
    cards: z.array(cardSchema),
});
export type Catalogue = z.infer<typeof catalogueSchema>;
export type CatalogueCard = z.infer<typeof cardSchema>;

const choice = <T extends z.ZodType>(item: T) =>
    z.object({ options: z.array(item), default: item });

export const roomOptionsSchema = z.object({
    timeLimits: choice(z.enum(["10m", "15m", "untilWin"])),
    turnTimerSeconds: choice(z.number().nullable()),
    responseSeconds: choice(z.number()),
    playerCounts: z.object({ min: z.number(), max: z.number() }),
    setsToWin: choice(z.number()),
    cashToWin: choice(z.number()),
    botLevels: choice(z.enum(["easy", "normal", "shark"])),
    requireReady: z.boolean().default(false),
    emotes: z
        .object({ options: z.array(z.string()), cooldownMs: z.number() })
        .default({ options: [], cooldownMs: 0 }),
});
export type RoomOptions = z.infer<typeof roomOptionsSchema>;

const nullString = z
    .string()
    .nullish()
    .transform((v) => v ?? null);
const nullNumber = z
    .number()
    .nullish()
    .transform((v) => v ?? null);

export const roomSchema = z.object({
    code: z.string(),
    hostId: z.string(),
    status: z.enum(["lobby", "playing", "finished"]),
    settings: z.object({
        maxPlayers: z.number(),
        timeLimit: z.enum(["10m", "15m", "untilWin"]),
        turnSeconds: nullNumber,
        responseSeconds: z.number(),
        teams: z.boolean(),
        setsToWin: z.number().default(3),
        cashToWin: z.number().default(15),
        visibility: z.enum(["public", "private"]).default("private"),
    }),
    coinTable: z
        .object({ tier: z.string(), format: z.string(), entry: z.number(), pot: z.number() })
        .optional(),
    seats: z.array(
        z.object({
            seat: z.number(),
            kind: z.enum(["human", "bot"]),
            playerId: nullString,
            name: z.string(),
            image: nullString,
            botLevel: nullString,
            team: z.union([z.literal(0), z.literal(1)]).optional(),
            ready: z.boolean().default(false),
        })
    ),
    matchId: nullString,
    version: z.number().optional(),
    createdAt: z.number().optional(),
});
export type Room = z.infer<typeof roomSchema>;
export type RoomSettings = Room["settings"];

const publicRoomSchema = z.object({
    code: z.string(),
    host: z.object({ name: z.string(), image: nullString }),
    seats: z.object({ taken: z.number(), max: z.number(), bots: z.number() }),
    timeLimit: z.enum(["10m", "15m", "untilWin"]),
    turnSeconds: nullNumber,
    teams: z.boolean(),
    setsToWin: z.number().default(3),
    cashToWin: z.number().default(15),
    createdAt: z.number(),
});
export type PublicRoom = z.infer<typeof publicRoomSchema>;

export const publicRoomsSchema = z.object({ rooms: z.array(publicRoomSchema) });

export const roomLookupSchema = z.object({
    room: roomSchema.nullable(),
    summary: publicRoomSchema,
});

export const coinTablesSchema = z.object({
    enabled: z.boolean(),
    tiers: z.array(z.object({ id: z.string(), name: z.string(), entry: z.number() })),
    formats: z.array(
        z.object({
            id: z.string(),
            label: z.string(),
            players: z.number(),
            teams: z.boolean(),
            timeLimit: z.enum(["10m", "15m", "untilWin"]),
        })
    ),
});
export type CoinTables = z.infer<typeof coinTablesSchema>;

export const coinQueueSchema = z.object({
    queue: z.discriminatedUnion("status", [
        z.object({ status: z.literal("idle") }),
        z.object({
            status: z.literal("waiting"),
            tier: z.string(),
            format: z.string(),
            joinedAt: z.number(),
            waiting: z.number(),
            players: z.number(),
        }),
        z.object({
            status: z.literal("matched"),
            tier: z.string(),
            format: z.string(),
            roomCode: z.string(),
        }),
    ]),
});
export type CoinQueue = z.infer<typeof coinQueueSchema>["queue"];
