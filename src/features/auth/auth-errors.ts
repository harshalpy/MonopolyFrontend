type AuthError = { code?: string | undefined; status?: number | undefined } | null | undefined;

const MESSAGES: Record<string, string> = {
    INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Check them and try again.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "That email already has an account. Log in instead.",
    PASSWORD_TOO_SHORT: "Use at least 8 characters for your password.",
    PASSWORD_TOO_LONG: "Use at most 128 characters for your password.",
    INVALID_EMAIL: "Enter a valid email address.",
    INVALID_DISPLAY_NAME: "Use 1 to 32 characters for your display name.",
    INVALID_IMAGE: "That photo couldn't be saved. Upload it again from Settings.",
    MISSING_RESPONSE: "Complete the security check, then try again.",
    VERIFICATION_FAILED: "The security check didn't pass. Try it again.",
    INVALID_TOKEN: "This link has expired or was already used. Ask for a new one.",
    account_not_linked: "That email already has an account. Log in with your email and password.",
    access_denied: "Sign-in was cancelled.",
};

export function authErrorMessage(error: AuthError | string): string {
    const code = typeof error === "string" ? error : error?.code;
    if (code && MESSAGES[code]) return MESSAGES[code];
    if (typeof error === "object" && error?.status === 429) {
        return "Too many attempts. Wait a minute and try again.";
    }
    return "Something went wrong. Try again in a moment.";
}
