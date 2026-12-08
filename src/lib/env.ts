import "server-only";
import { z } from "zod";
import { httpUrl } from "@/lib/config-urls";

const SHA256_FINGERPRINT = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

const envSchema = z.object({
    API_BASE_URL: httpUrl.default("http://127.0.0.1:6060"),
    SITE_URL: httpUrl.default("http://localhost:8000"),
    APPLE_TEAM_ID: z
        .string()
        .regex(/^[A-Z0-9]{10}$/, "must be a 10-character Apple Team ID")
        .optional(),
    ANDROID_SHA256_CERT_FINGERPRINTS: z
        .string()
        .default("")
        .transform((list) =>
            list
                .split(",")
                .map((item) => item.trim().toUpperCase())
                .filter(Boolean)
        )
        .pipe(
            z.array(
                z.string().regex(SHA256_FINGERPRINT, "must be colon-separated SHA-256 fingerprints")
            )
        ),
});

function loadEnv() {
    const result = envSchema.safeParse({
        API_BASE_URL: process.env.API_BASE_URL || undefined,
        SITE_URL: process.env.SITE_URL || undefined,
        APPLE_TEAM_ID: process.env.APPLE_TEAM_ID || undefined,
        ANDROID_SHA256_CERT_FINGERPRINTS: process.env.ANDROID_SHA256_CERT_FINGERPRINTS || undefined,
    });
    if (!result.success) {
        const issues = result.error.issues.map(
            (issue) => `${String(issue.path[0])} ${issue.message}`
        );
        throw new Error(`Invalid environment configuration: ${issues.join("; ")}`);
    }
    return result.data;
}

export const env = loadEnv();
