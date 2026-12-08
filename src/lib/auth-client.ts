import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
    basePath: "/api/v1/auth",
    plugins: [
        inferAdditionalFields({
            user: {
                newsletterConsent: {
                    type: "boolean",
                    required: false,
                    defaultValue: false,
                    input: true,
                },
            },
        }),
    ],
});
