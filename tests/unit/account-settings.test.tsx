import { it, vi, expect, describe, beforeEach } from "vitest";
import { AccountSettings } from "@/features/account/account-settings";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const { authClient, session, router, search, refetch, avatar } = vi.hoisted(() => ({
    authClient: { useSession: vi.fn(), updateUser: vi.fn() },
    session: {
        user: {
            name: "Felix Fox",
            email: "felix@example.test",
            image: "/api/v1/avatars/u1.webp?v=0123456789",
            newsletterConsent: false,
        },
    },
    router: { push: vi.fn(), refresh: vi.fn() },
    search: { current: new URLSearchParams() },
    refetch: vi.fn(),
    avatar: { uploadAvatar: vi.fn(), removeAvatar: vi.fn() },
}));
vi.mock("@/lib/auth-client", () => ({ authClient }));
vi.mock("next/navigation", () => ({
    useRouter: () => router,
    useSearchParams: () => search.current,
}));
vi.mock("@/features/account/upload-avatar", () => avatar);
vi.mock("@/features/account/resize-avatar", () => ({
    assertAvatarFile: () => undefined,
}));

const signedIn = () =>
    authClient.useSession.mockReturnValue({ data: session, isPending: false, refetch });

beforeEach(() => {
    search.current = new URLSearchParams();
    router.push.mockClear();
    router.refresh.mockClear();
    refetch.mockReset().mockResolvedValue(undefined);
    authClient.updateUser.mockReset().mockResolvedValue({ data: { status: true }, error: null });
});

describe("<AccountSettings />", () => {
    it("asks guests to log in first", () => {
        authClient.useSession.mockReturnValue({ data: null, isPending: false });
        render(<AccountSettings />);

        expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
            "href",
            "/login?next=%2Fsettings"
        );
    });

    it("shows the current name and the email, which can't be edited here", () => {
        signedIn();
        render(<AccountSettings />);

        expect(screen.getByLabelText("Display name")).toHaveValue("Felix Fox");
        expect(screen.getByLabelText("Email")).toHaveValue("felix@example.test");
        expect(screen.getByLabelText("Email")).toBeDisabled();
    });

    it("saves a new display name and goes to Play", async () => {
        signedIn();
        authClient.updateUser.mockResolvedValue({ data: { status: true }, error: null });
        render(<AccountSettings />);

        fireEvent.change(screen.getByLabelText("Display name"), {
            target: { value: " Felix the Fox " },
        });
        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/play"));
        expect(authClient.updateUser).toHaveBeenCalledWith({
            name: "Felix the Fox",
            newsletterConsent: false,
        });
        expect(router.refresh).toHaveBeenCalled();
    });

    it("honors next after saving", async () => {
        search.current = new URLSearchParams("next=/room/CAX287");
        signedIn();
        authClient.updateUser.mockResolvedValue({ data: { status: true }, error: null });
        render(<AccountSettings />);

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/room/CAX287"));
    });

    it("uploads a photo through /me/avatar, never sends image to updateUser, and refreshes the session", async () => {
        signedIn();
        avatar.uploadAvatar.mockResolvedValue("/api/v1/avatars/u1.webp?v=abcdef0123");
        const { container } = render(<AccountSettings />);
        const file = new File(["x"], "me.png", { type: "image/png" });
        const input = container.querySelector<HTMLInputElement>('input[type="file"]');
        if (!input) throw new Error("no file input");

        fireEvent.change(input, { target: { files: [file] } });
        await screen.findByRole("button", { name: "Change photo" });
        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/play"));
        expect(avatar.uploadAvatar).toHaveBeenCalledWith(file);
        expect(authClient.updateUser).toHaveBeenCalledWith({
            name: "Felix Fox",
            newsletterConsent: false,
        });
        expect(refetch).toHaveBeenCalledWith({ query: { disableCookieCache: true } });
    });

    it("removes a photo through DELETE /me/avatar without sending image: null", async () => {
        signedIn();
        avatar.removeAvatar.mockResolvedValue(undefined);
        render(<AccountSettings />);

        fireEvent.click(screen.getByRole("button", { name: "Remove" }));
        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => expect(router.push).toHaveBeenCalled());
        expect(avatar.removeAvatar).toHaveBeenCalled();
        expect(authClient.updateUser).toHaveBeenCalledWith({
            name: "Felix Fox",
            newsletterConsent: false,
        });
        expect(refetch).toHaveBeenCalledWith({ query: { disableCookieCache: true } });
    });

    it("skips the session refresh when only the name changed", async () => {
        signedIn();
        render(<AccountSettings />);

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => expect(router.push).toHaveBeenCalled());
        expect(refetch).not.toHaveBeenCalled();
    });

    it("explains a name the Backend rejects", async () => {
        signedIn();
        authClient.updateUser.mockResolvedValue({
            data: null,
            error: { code: "INVALID_DISPLAY_NAME", status: 400 },
        });
        render(<AccountSettings />);

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Use 1 to 32 characters");
    });
});
