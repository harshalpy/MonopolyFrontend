import { it, vi, expect, describe, afterEach } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import { EmoteBubble, EmotePicker, EmoteProvider } from "@/features/game/table/emotes";

afterEach(() => {
    vi.useRealTimers();
});

const emotes = (send = vi.fn(), bySeat = {}) => ({
    options: ["gg", "laugh", "brand-new"],
    cooldownMs: 3000,
    bySeat,
    send,
});

describe("table emotes", () => {
    it("sends an emote, then waits out the cooldown", () => {
        vi.useFakeTimers();
        const send = vi.fn();
        render(
            <EmoteProvider value={emotes(send)}>
                <EmotePicker />
            </EmoteProvider>
        );

        fireEvent.click(screen.getByRole("button", { name: "Send an emote" }));
        const group = screen.getByRole("group", { name: "Emotes" });
        expect(group).toHaveTextContent("brand-new");
        fireEvent.click(screen.getByRole("button", { name: /Good game/ }));

        expect(send).toHaveBeenCalledWith("gg");
        expect(screen.getByRole("button", { name: "Emotes (cooling down)" })).toBeDisabled();
        act(() => {
            vi.advanceTimersByTime(3000);
        });
        expect(screen.getByRole("button", { name: "Send an emote" })).toBeEnabled();
    });

    it("hides the picker when the room has no emotes", () => {
        render(
            <EmoteProvider value={null}>
                <EmotePicker />
            </EmoteProvider>
        );
        expect(screen.queryByRole("button", { name: "Send an emote" })).not.toBeInTheDocument();
    });

    it("shows a bubble on the seat that sent one", async () => {
        render(
            <EmoteProvider value={emotes(vi.fn(), { 1: { emote: "laugh", key: 1 } })}>
                <span className="relative inline-block size-8">
                    <EmoteBubble seat={1} name="Rosa" />
                    <EmoteBubble seat={2} name="Kai" />
                </span>
            </EmoteProvider>
        );
        expect(await screen.findByRole("status", { name: "Rosa: Haha" })).toBeInTheDocument();
        expect(screen.queryByRole("status", { name: /Kai/ })).not.toBeInTheDocument();
    });

    it("portals the bubble outside overflow-hidden parents so it can float up", async () => {
        render(
            <EmoteProvider value={emotes(vi.fn(), { 1: { emote: "laugh", key: 1 } })}>
                <div data-overflow="" style={{ overflow: "hidden", height: 40 }}>
                    <span className="relative inline-block size-8">
                        <EmoteBubble seat={1} name="Rosa" />
                    </span>
                </div>
            </EmoteProvider>
        );
        const bubble = await screen.findByRole("status", { name: "Rosa: Haha" });
        expect(bubble.closest("[data-overflow]")).toBeNull();
        expect(bubble).toHaveClass("animate-emote-bubble");
    });
});
