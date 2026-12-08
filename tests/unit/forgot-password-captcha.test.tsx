import { it, vi, expect, describe, beforeEach } from "vitest";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

const { authClient, widget } = vi.hoisted(() => {
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";
    return {
        authClient: { requestPasswordReset: vi.fn() },
        widget: { renders: 0, solve: null as null | ((token: string) => void) },
    };
});
vi.mock("@/lib/auth-client", () => ({ authClient }));

beforeEach(() => {
    widget.renders = 0;
    widget.solve = null;
    authClient.requestPasswordReset.mockReset();
    window.turnstile = {
        render: (_element, options) => {
            widget.renders += 1;
            widget.solve = options.callback as (token: string) => void;
            return `widget-${widget.renders}`;
        },
        reset: vi.fn(),
        remove: vi.fn(),
    };
});

async function solveCaptcha(token: string) {
    const script = document.head.querySelector('script[src*="challenges.cloudflare.com"]');
    script?.dispatchEvent(new Event("load"));
    await waitFor(() => expect(widget.solve).not.toBeNull());
    widget.solve?.(token);
}

describe("<ForgotPasswordForm /> with Turnstile on", () => {
    it("waits for the security check, then sends its token as x-captcha-response", async () => {
        authClient.requestPasswordReset.mockResolvedValue({ data: {}, error: null });
        render(<ForgotPasswordForm />);
        const send = screen.getByRole("button", { name: "Send reset link" });
        expect(send).toBeDisabled();

        await solveCaptcha("turnstile-token");
        await waitFor(() => expect(send).toBeEnabled());
        fireEvent.change(screen.getByLabelText("Email"), {
            target: { value: "felix@example.test" },
        });
        fireEvent.click(send);

        expect(await screen.findByText(/If that email has an account/)).toBeInTheDocument();
        expect(authClient.requestPasswordReset).toHaveBeenCalledWith({
            email: "felix@example.test",
            redirectTo: "/reset-password",
            fetchOptions: { headers: { "x-captcha-response": "turnstile-token" } },
        });
    });

    it("asks for a fresh check after a refused request, since tokens are single-use", async () => {
        authClient.requestPasswordReset.mockResolvedValue({
            data: null,
            error: { code: "VERIFICATION_FAILED", status: 403 },
        });
        render(<ForgotPasswordForm />);
        await solveCaptcha("used-token");
        fireEvent.change(screen.getByLabelText("Email"), {
            target: { value: "felix@example.test" },
        });
        fireEvent.click(await screen.findByRole("button", { name: "Send reset link" }));

        expect(
            await screen.findByText("The security check didn't pass. Try it again.")
        ).toBeVisible();
        await waitFor(() => expect(widget.renders).toBe(2));
        expect(screen.getByRole("button", { name: "Send reset link" })).toBeDisabled();
    });
});
