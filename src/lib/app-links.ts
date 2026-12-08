const APP_ID = "com.dealempire.app";

export function appleAppSiteAssociation(teamId: string | undefined) {
    return {
        applinks: {
            details: [
                {
                    appIDs: [`${teamId ?? "APPLE_TEAM_ID"}.${APP_ID}`],
                    components: [
                        { "/": "/room/*", "comment": "Room invites open the join confirmation" },
                        { "/": "/reset-password", "comment": "Password reset links" },
                        { "/": "/auth/verify-email", "comment": "Email verification links" },
                    ],
                },
            ],
        },
    };
}

export function assetLinks(fingerprints: readonly string[]) {
    return [
        {
            relation: ["delegate_permission/common.handle_all_urls"],
            target: {
                namespace: "android_app",
                package_name: APP_ID,
                sha256_cert_fingerprints: fingerprints.length
                    ? [...fingerprints]
                    : ["SHA256_CERT_FINGERPRINT"],
            },
        },
    ];
}
