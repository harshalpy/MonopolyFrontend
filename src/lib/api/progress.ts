import { z } from "zod";
import { call } from "./client";
import { statsSchema } from "@/schemas/stats";
import { rewardClaimSchema } from "@/schemas/rewards";
import {
    likesSchema,
    claimSchema,
    profileSchema,
    missionsSchema,
    progressSchema,
} from "@/schemas/progress";

export const getStats = () => call("/api/v1/me/stats", statsSchema).then((r) => r.stats);

export const getProgress = () =>
    call("/api/v1/me/progress", progressSchema).then((r) => r.progress);

export const setPins = (pinned: string[]) =>
    call("/api/v1/me/pins", z.object({ pinned: z.array(z.string()) }), { pinned }, "PUT").then(
        (r) => r.pinned
    );

export const getMissions = () =>
    call("/api/v1/me/missions", missionsSchema).then((r) => r.missions);

export const claimMission = (period: string, slot: number) =>
    call("/api/v1/me/missions/claim", claimSchema, { period, slot });

export const rerollMission = (slot: number) =>
    call("/api/v1/me/missions/reroll", missionsSchema, { slot }).then((r) => r.missions);

export const getProfile = (id: string) =>
    call(`/api/v1/players/${encodeURIComponent(id)}`, profileSchema).then((r) => r.profile);

export const getLikes = () => call("/api/v1/me/likes", likesSchema).then((r) => r.likes);

export const likePlayer = (id: string) =>
    call(`/api/v1/players/${encodeURIComponent(id)}/like`, likesSchema, {}).then((r) => r.likes);

export const claimDailyReward = (claim: { kind: "login" } | { kind: "matches"; matches: number }) =>
    call("/api/v1/me/daily-rewards/claim", rewardClaimSchema, claim);
