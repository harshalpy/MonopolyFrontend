import { z } from "zod";
import { call } from "./client";
import { walletSchema } from "@/schemas/stats";
import { dailyRewardsSchema } from "@/schemas/rewards";

const meBootstrapSchema = z.object({
    wallet: walletSchema.shape.wallet,
    rewards: dailyRewardsSchema.shape.rewards,
});

export const getMeBootstrap = () => call("/api/v1/me/bootstrap", meBootstrapSchema);
