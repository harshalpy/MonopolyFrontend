// @vitest-environment node
import { it, vi, expect, describe, beforeEach } from "vitest";

const FINGERPRINT = Array.from({ length: 32 }, () => "AB").join(":");

async function load() {
    vi.resetModules();
    const apple = await import("@/app/.well-known/apple-app-site-association/route");
    const android = await import("@/app/.well-known/assetlinks.json/route");
    return { apple: apple.GET(), android: android.GET() };
}

beforeEach(() => {
    vi.stubEnv("APPLE_TEAM_ID", "");
    vi.stubEnv("ANDROID_SHA256_CERT_FINGERPRINTS", "");
});

describe("universal and app link site files", () => {
    it("serve JSON with the team id and fingerprints from the environment", async () => {
        vi.stubEnv("APPLE_TEAM_ID", "ABCDE12345");
        vi.stubEnv(
            "ANDROID_SHA256_CERT_FINGERPRINTS",
            `${FINGERPRINT.toLowerCase()}, ${FINGERPRINT}`
        );
        const { apple, android } = await load();

        expect(apple.headers.get("content-type")).toBe("application/json");
        expect(android.headers.get("content-type")).toBe("application/json");
        expect(await apple.json()).toEqual({
            applinks: {
                details: [
                    {
                        appIDs: ["ABCDE12345.com.dealempire.app"],
                        components: [
                            {
                                "/": "/room/*",
                                "comment": "Room invites open the join confirmation",
                            },
                            { "/": "/reset-password", "comment": "Password reset links" },
                            {
                                "/": "/auth/verify-email",
                                "comment": "Email verification links",
                            },
                        ],
                    },
                ],
            },
        });
        expect(await android.json()).toEqual([
            {
                relation: ["delegate_permission/common.handle_all_urls"],
                target: {
                    namespace: "android_app",
                    package_name: "com.dealempire.app",
                    sha256_cert_fingerprints: [FINGERPRINT, FINGERPRINT],
                },
            },
        ]);
    });

    it("fall back to the documented placeholders when the variables are unset", async () => {
        const { apple, android } = await load();
        const aasa = (await apple.json()) as { applinks: { details: { appIDs: string[] }[] } };
        const links = (await android.json()) as { target: { sha256_cert_fingerprints: [] } }[];

        expect(aasa.applinks.details[0]?.appIDs).toEqual(["APPLE_TEAM_ID.com.dealempire.app"]);
        expect(links[0]?.target.sha256_cert_fingerprints).toEqual(["SHA256_CERT_FINGERPRINT"]);
    });

    it("refuse malformed values and name the variable, never its value", async () => {
        vi.stubEnv("ANDROID_SHA256_CERT_FINGERPRINTS", "not-a-fingerprint");
        await expect(load()).rejects.toThrow(/ANDROID_SHA256_CERT_FINGERPRINTS must be/);
        await expect(load()).rejects.not.toThrow(/not-a-fingerprint/);

        vi.stubEnv("ANDROID_SHA256_CERT_FINGERPRINTS", "");
        vi.stubEnv("APPLE_TEAM_ID", "short");
        await expect(load()).rejects.toThrow(/^Invalid environment configuration: APPLE_TEAM_ID/);
    });
});
