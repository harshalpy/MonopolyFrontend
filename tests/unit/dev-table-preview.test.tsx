import { it, vi, expect, describe, beforeEach } from "vitest";
import { DevTablePreview } from "@/features/dev/dev-table-preview";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("@/lib/auth-client", () => ({
    authClient: { useSession: () => ({ data: null, isPending: false }) },
}));

describe("<DevTablePreview />", () => {
    beforeEach(() => {
        vi.stubGlobal(
            "matchMedia",
            vi.fn(() => ({
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            }))
        );
    });

    it("deals a live-looking table on your turn without touching the network", () => {
        const fetch = vi.fn<typeof globalThis.fetch>();
        vi.stubGlobal("fetch", fetch);
        render(<DevTablePreview view="table" players={4} myTurn />);

        expect(screen.getByRole("region", { name: "Your area" })).toBeInTheDocument();
        expect(screen.getByRole("list", { name: "Your hand" }).children).toHaveLength(7);
        expect(screen.getByRole("complementary", { name: "Other players" })).toBeInTheDocument();
        expect(screen.getByRole("region", { name: "Rio (bot)" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /End turn/ }));
        expect(fetch).not.toHaveBeenCalled();
    });

    it("shows another player's turn without the End turn button", () => {
        render(<DevTablePreview view="table" players={2} myTurn={false} />);

        expect(screen.getByRole("status", { name: "Ava (bot) is playing" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /End turn/ })).not.toBeInTheDocument();
        // 2-player: featured opponent uses the full middle - no empty side rail.
        expect(
            screen.queryByRole("complementary", { name: "Other players" })
        ).not.toBeInTheDocument();
    });

    it("previews the lobby you host and the results screen", () => {
        const { unmount } = render(<DevTablePreview view="lobby" players={3} myTurn={false} />);
        expect(screen.getByRole("heading", { name: "Who’s seated" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Start match" })).toBeInTheDocument();
        unmount();

        render(<DevTablePreview view="results" players={3} myTurn />);
        expect(screen.getByRole("heading", { name: "You built the empire!" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Play again" })).toBeInTheDocument();
    });
});
