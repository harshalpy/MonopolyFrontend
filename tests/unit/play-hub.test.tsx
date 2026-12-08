import { roomOptions } from "./room-fixtures";
import { it, vi, expect, describe } from "vitest";
import { PlayHub } from "@/features/play/play-hub";
import { hasDirectJoin } from "@/features/game/direct-join";
import { render, screen, fireEvent } from "@testing-library/react";
import {
    stepsFor,
    needsTarget,
    initialSeat,
    currentStep,
} from "@/features/game/table/target-steps";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/auth-client", () => ({
    authClient: { useSession: () => ({ data: { user: { id: "u1" } }, isPending: false }) },
}));
vi.mock("@/lib/api/rooms", () => ({ createRoom: vi.fn() }));

describe("<PlayHub />", () => {
    it("explains a kick after the room sends you back here", () => {
        render(<PlayHub options={roomOptions} providers={[]} notice="ROOM_KICKED" />);
        expect(screen.getByRole("alert")).toHaveTextContent("The host removed you from that room.");
        expect(screen.queryByRole("meter")).not.toBeInTheDocument();
    });

    it("explains an expired verification link, which Better Auth sends back as ?error=", () => {
        render(<PlayHub options={roomOptions} providers={[]} notice="TOKEN_EXPIRED" />);
        expect(screen.getByRole("alert")).toHaveTextContent("verification link has expired");
    });

    it("stays on the hub when room options are unavailable", () => {
        render(<PlayHub options={null} providers={[]} />);
        expect(screen.getByRole("status")).toHaveTextContent(/game server/i);
        expect(screen.queryByRole("button", { name: "Create room" })).not.toBeInTheDocument();
        expect(
            screen.getByRole("heading", { level: 1, name: "Take a seat at the table." })
        ).toBeVisible();
    });

    it("joins by code straight away, skipping the invite confirmation", () => {
        sessionStorage.clear();
        render(<PlayHub options={roomOptions} providers={[]} />);
        fireEvent.change(screen.getByLabelText(/Room code/), { target: { value: "ab12cd" } });
        fireEvent.click(screen.getByRole("button", { name: "Join room" }));

        expect(router.push).toHaveBeenCalledWith("/room/AB12CD");
        expect(hasDirectJoin("AB12CD")).toBe(true);
    });
});

describe("target steps", () => {
    const quickGrab = (targetSeat: number, targetCardId?: string) => ({
        kind: "action" as const,
        cardId: "action-quick-grab-a",
        targetSeat,
        targetCardId,
    });

    it("walks player, then card, skipping the player when there's only one", () => {
        const options = [quickGrab(1, "p1"), quickGrab(1, "p2")];
        expect(needsTarget(options)).toBe(true);
        expect(needsTarget([{ kind: "endTurn" }])).toBe(false);
        expect(stepsFor(options)).toEqual(["player", "target"]);
        expect(initialSeat(options, [1])).toBe(1);
        expect(initialSeat([quickGrab(1), quickGrab(2)], [1, 2])).toBeNull();
        expect(currentStep(null, null)).toBe("player");
        expect(currentStep(1, "p1")).toBe("give");
    });
});
