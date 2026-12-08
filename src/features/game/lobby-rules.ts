import type { Room, RoomOptions } from "@/schemas/game";

type Seat = Room["seats"][number];

export function joinNames(names: readonly string[]) {
    if (names.length <= 1) return names[0] ?? "";
    return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

const isPerson = (seat: Seat) => seat.kind === "human";

export function readyOf(room: Room, options: RoomOptions, seat: Seat): boolean | undefined {
    if (!options.requireReady || !isPerson(seat) || seat.playerId === room.hostId) return undefined;
    return seat.ready;
}

export function notReady(room: Room, options: RoomOptions) {
    return room.seats.filter((seat) => readyOf(room, options, seat) === false).map((s) => s.name);
}

const plural = (count: number, word: string) => `${count} more ${word}${count === 1 ? "" : "s"}`;

export function startBlocker(room: Room, options: RoomOptions): string | null {
    const seats = room.seats.length;
    if (room.settings.teams && seats !== 4) return "Teams need four players at the table.";
    const min = options.playerCounts.min;
    if (seats < min) return `Add ${plural(min - seats, "player")} to start.`;
    const waiting = notReady(room, options);
    if (waiting.length > 0) return `Waiting for ${joinNames(waiting)} to get ready.`;
    return null;
}
