import { z } from "zod";
import { call } from "./client";
import { roomSchema, roomLookupSchema, publicRoomsSchema, type RoomSettings } from "@/schemas/game";

const ticketSchema = z.object({ url: z.string() });

export const createRoom = (settings: Partial<RoomSettings>) =>
    call("/api/v1/rooms", z.object({ room: roomSchema }), { settings }).then((r) => r.room);

export const listPublicRooms = () =>
    call("/api/v1/rooms/public", publicRoomsSchema).then((r) => r.rooms);

export const getRoomSummary = (code: string) =>
    call(`/api/v1/rooms/${encodeURIComponent(code)}`, roomLookupSchema);

export const realtimeTicket = () =>
    call("/api/v1/realtime/ticket", ticketSchema, {}).then((t) => t.url);
