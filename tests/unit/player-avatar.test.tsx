import { it, vi, expect, describe } from "vitest";
import { BackgroundMusic } from "@/features/game/background-music";
import { render, screen, fireEvent } from "@testing-library/react";
import { PlayerAvatar, initialsOf } from "@/components/player-avatar";

describe("<PlayerAvatar />", () => {
    it("serves proxied uploads and bot art as-is (no /_next/image)", () => {
        const { container } = render(
            <>
                <PlayerAvatar name="Rosa" image="/api/v1/avatars/u1.jpg" size={40} />
                <PlayerAvatar name="Ava" image="/bots/ava.jpg" size={40} />
            </>
        );
        const [upload, bot] = container.querySelectorAll("img");
        expect(upload).toHaveAttribute("src", "/api/v1/avatars/u1.jpg");
        expect(bot).toHaveAttribute("src", "/bots/ava.jpg");
        expect(bot?.getAttribute("src")).not.toContain("/_next/image");
    });

    it("falls back to initials, or a robot for bots", () => {
        const { container } = render(
            <>
                <PlayerAvatar name="rosa kim" image={null} size={40} initials={2} />
                <PlayerAvatar name="Ava" image={null} size={40} isBot />
            </>
        );
        expect(screen.getByText("RK")).toBeInTheDocument();
        expect(container.querySelector("svg")).not.toBeNull();
        expect(initialsOf("  ")).toBe("?");
        expect(initialsOf("Max", 2)).toBe("MA");
    });
});

describe("<BackgroundMusic />", () => {
    it("doesn't download the track until the first tap, then plays at half volume", () => {
        const play = vi.fn(() => Promise.resolve());
        const audio = vi.fn(function (this: {
            play: typeof play;
            pause: () => void;
            paused: boolean;
            volume: number;
        }) {
            this.play = play;
            this.pause = vi.fn();
            this.paused = true;
            this.volume = 1;
        });
        vi.stubGlobal("Audio", audio);
        render(<BackgroundMusic />);

        expect(audio).not.toHaveBeenCalled();
        fireEvent.pointerDown(window);
        expect(audio).toHaveBeenCalledWith("/audio/happy-beat.mp3");
        expect(play).toHaveBeenCalled();
        expect(audio.mock.instances[0]).toMatchObject({ volume: 0.5 });
    });
});
