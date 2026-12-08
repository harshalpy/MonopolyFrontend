import { LoginForm } from "@/features/auth/login-form";
import { SignupForm } from "@/features/auth/signup-form";
import { it, vi, expect, describe, beforeEach } from "vitest";
import { authErrorMessage } from "@/features/auth/auth-errors";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

const { authClient, search, router } = vi.hoisted(() => ({
    authClient: {
        signIn: { email: vi.fn(), social: vi.fn() },
        signUp: { email: vi.fn() },
        requestPasswordReset: vi.fn(),
        resetPassword: vi.fn(),
        $store: { notify: vi.fn() },
    },
    search: { current: new URLSearchParams() },
    router: { push: vi.fn(), refresh: vi.fn() },
}));
vi.mock("@/lib/auth-client", () => ({ authClient }));
vi.mock("next/navigation", () => ({
    useRouter: () => router,
    useSearchParams: () => search.current,
}));

const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => {
    search.current = new URLSearchParams();
});

describe("<LoginForm />", () => {
    it("shows the Google button when the Backend has turned it on", () => {
        render(<LoginForm providers={["google"]} />);

        expect(screen.getByRole("button", { name: "Continue with Google" })).toBeInTheDocument();
    });

    it("shows only the email form when Google is off", () => {
        render(<LoginForm providers={[]} />);

        expect(screen.queryByRole("button", { name: /continue with/i })).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute(
            "href",
            "/forgot-password"
        );
    });

    it("signs in with email and goes home", async () => {
        authClient.signIn.email.mockResolvedValue({ data: {}, error: null });
        render(<LoginForm providers={[]} />);

        fill("Email", "felix@example.test");
        fill("Password", "not-a-real-password");
        fireEvent.click(screen.getByRole("button", { name: "Log in" }));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/"));
        expect(authClient.signIn.email).toHaveBeenCalledWith({
            email: "felix@example.test",
            password: "not-a-real-password",
            callbackURL: "/",
            fetchOptions: { headers: undefined },
        });
    });

    it("explains a wrong password without blaming either field", async () => {
        authClient.signIn.email.mockResolvedValue({
            data: null,
            error: { code: "INVALID_EMAIL_OR_PASSWORD", status: 401 },
        });
        render(<LoginForm providers={[]} />);

        fill("Email", "felix@example.test");
        fill("Password", "wrong-password");
        fireEvent.click(screen.getByRole("button", { name: "Log in" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "That email and password don't match"
        );
    });

    it("shows an error passed back from Google", () => {
        search.current = new URLSearchParams("error=account_not_linked");
        render(<LoginForm providers={["google"]} />);

        expect(screen.getByRole("alert")).toHaveTextContent("That email already has an account");
    });

    it("starts Google sign-in and returns home afterwards", () => {
        authClient.signIn.social.mockReturnValue(new Promise(() => undefined));
        render(<LoginForm providers={["google"]} />);

        fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
        expect(authClient.signIn.social).toHaveBeenCalledWith({
            provider: "google",
            callbackURL: "/",
            errorCallbackURL: "/login",
        });
    });

    it("returns to the invite room when next is set", async () => {
        search.current = new URLSearchParams("next=/room/CAX287");
        authClient.signIn.email.mockResolvedValue({ data: {}, error: null });
        render(<LoginForm providers={[]} />);

        fill("Email", "felix@example.test");
        fill("Password", "not-a-real-password");
        fireEvent.click(screen.getByRole("button", { name: "Log in" }));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/room/CAX287"));
        expect(authClient.signIn.email).toHaveBeenCalledWith({
            email: "felix@example.test",
            password: "not-a-real-password",
            callbackURL: "/room/CAX287",
            fetchOptions: { headers: undefined },
        });
    });

    it("ignores an open-redirect next value", async () => {
        search.current = new URLSearchParams("next=https://evil.example");
        authClient.signIn.email.mockResolvedValue({ data: {}, error: null });
        render(<LoginForm providers={[]} />);

        fill("Email", "felix@example.test");
        fill("Password", "not-a-real-password");
        fireEvent.click(screen.getByRole("button", { name: "Log in" }));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/"));
    });
});

describe("<SignupForm />", () => {
    it("signs the player in and goes home after signing up", async () => {
        authClient.signUp.email.mockResolvedValue({ data: {}, error: null });
        render(<SignupForm providers={[]} />);

        fill("Display name", " Felix ");
        fill("Email", "felix@example.test");
        fill("Password", "not-a-real-password");
        fireEvent.click(screen.getByRole("button", { name: "Create account" }));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/"));
        expect(authClient.signUp.email).toHaveBeenCalledWith({
            name: "Felix",
            email: "felix@example.test",
            password: "not-a-real-password",
            newsletterConsent: false,
            callbackURL: "/",
            fetchOptions: { headers: undefined },
        });
    });

    it("records newsletter consent when the box is ticked", async () => {
        authClient.signUp.email.mockResolvedValue({ data: {}, error: null });
        render(<SignupForm providers={[]} />);

        fill("Display name", "Felix");
        fill("Email", "felix@example.test");
        fill("Password", "not-a-real-password");
        fireEvent.click(screen.getByRole("checkbox"));
        fireEvent.click(screen.getByRole("button", { name: "Create account" }));

        await waitFor(() =>
            expect(authClient.signUp.email).toHaveBeenCalledWith(
                expect.objectContaining({ newsletterConsent: true })
            )
        );
    });

    it("sends players with an existing account to log in", async () => {
        authClient.signUp.email.mockResolvedValue({
            data: null,
            error: { code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", status: 422 },
        });
        render(<SignupForm providers={[]} />);

        fill("Display name", "Felix");
        fill("Email", "felix@example.test");
        fill("Password", "not-a-real-password");
        fireEvent.click(screen.getByRole("button", { name: "Create account" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Log in instead");
    });
});

describe("password reset", () => {
    it("gives the same answer whether or not the email has an account", async () => {
        authClient.requestPasswordReset.mockResolvedValue({ data: {}, error: null });
        render(<ForgotPasswordForm />);

        fill("Email", "nobody@example.test");
        fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

        expect(await screen.findByText(/If that email has an account/)).toBeInTheDocument();
        expect(authClient.requestPasswordReset).toHaveBeenCalledWith({
            email: "nobody@example.test",
            redirectTo: "/reset-password",
            fetchOptions: { headers: undefined },
        });
    });

    it("offers a new link when the reset link is missing or expired", () => {
        render(<ResetPasswordForm />);

        expect(screen.getByRole("alert")).toHaveTextContent("This link has expired");
        expect(screen.getByRole("link", { name: "Get a new link" })).toHaveAttribute(
            "href",
            "/forgot-password"
        );
        expect(screen.getByRole("button", { name: "Save new password" })).toBeDisabled();
    });

    it("saves the new password with the link's token", async () => {
        search.current = new URLSearchParams("token=reset-token");
        authClient.resetPassword.mockResolvedValue({ data: {}, error: null });
        render(<ResetPasswordForm />);

        fill("New password", "a-brand-new-password");
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        expect(await screen.findByText("Password updated")).toBeInTheDocument();
        expect(authClient.resetPassword).toHaveBeenCalledWith({
            newPassword: "a-brand-new-password",
            token: "reset-token",
        });
        expect(authClient.$store.notify).toHaveBeenCalledWith("$sessionSignal");
    });
});

describe("authErrorMessage", () => {
    it("asks the player to slow down when rate-limited", () => {
        expect(authErrorMessage({ status: 429 })).toContain("Too many attempts");
    });

    it("falls back to a generic message for unknown errors", () => {
        expect(authErrorMessage({ code: "SOMETHING_NEW" })).toBe(
            "Something went wrong. Try again in a moment."
        );
    });
});
