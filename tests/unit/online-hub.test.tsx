import { createRoom } from "@/lib/api/rooms";
import { roomOptions } from "./room-fixtures";
import type { RoomOptions } from "@/schemas/game";
import { it, vi, expect, describe } from "vitest";
import { OnlineHub } from "@/features/online/online-hub";
import { render, screen, within, fireEvent } from "@testing-library/react";

const rooms = vi.hoisted(() => ({
    current: [] as unknown[],
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/lib/auth-client", () => ({
    authClient: { useSession: () => ({ data: { user: { id: "u1" } }, isPending: false }) },
}));
vi.mock("@/lib/api/rooms", () => ({
    listPublicRooms: () => Promise.resolve(rooms.current),
    createRoom: vi.fn(),
}));

const options: RoomOptions = {
    ...roomOptions,
    timeLimits: { options: ["10m", "15m", "untilWin"], default: "15m" },
};

describe("<OnlineHub />", () => {
    it("lists open public rooms with a join link and their seats", async () => {
        rooms.current = [
            {
                code: "AB12CD",
                host: { name: "Felix", image: null },
                seats: { taken: 2, max: 4, bots: 1 },
                timeLimit: "15m",
                turnSeconds: 60,
                teams: false,
                setsToWin: 4,
                cashToWin: 10,
                createdAt: 1,
            },
        ];
        render(<OnlineHub options={options} />);

        const list = within(await screen.findByRole("list"));
        expect(list.getByText("Felix's table")).toBeInTheDocument();
        expect(
            list.getByRole("link", { name: /Join Felix's table, 2 seats open/ })
        ).toHaveAttribute("href", "/room/AB12CD");
        expect(screen.getByText("1 open table · updates live")).toBeInTheDocument();
        expect(list.getByText("4 sets + 10M")).toBeInTheDocument();
    });

    it("always creates a public room and says when no tables are open", async () => {
        rooms.current = [];
        vi.mocked(createRoom).mockResolvedValue({ code: "AB12CD" } as Awaited<
            ReturnType<typeof createRoom>
        >);
        render(<OnlineHub options={options} />);

        expect(await screen.findByText("No open tables right now")).toBeInTheDocument();
        expect(screen.queryByText("Who can join")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Create room" }));
        expect(createRoom).toHaveBeenCalledWith(
            expect.objectContaining({ visibility: "public", setsToWin: 3, cashToWin: 15 })
        );
    });

    it("keeps the page up when the room rules can't load", () => {
        rooms.current = [];
        render(<OnlineHub options={null} />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Pull up a chair");
        expect(screen.getByRole("status")).toHaveTextContent("needs the game server");
        expect(screen.queryByRole("button", { name: /Create room/ })).not.toBeInTheDocument();
    });
});
