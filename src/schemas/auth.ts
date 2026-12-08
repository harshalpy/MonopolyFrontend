import { z } from "zod";

const SOCIAL_PROVIDERS = ["google"] as const;
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

const isKnownProvider = (value: string): value is SocialProvider =>
    (SOCIAL_PROVIDERS as readonly string[]).includes(value);

export const authProvidersSchema = z.object({
    social: z.array(z.string()).transform((providers) => providers.filter(isKnownProvider)),
});
