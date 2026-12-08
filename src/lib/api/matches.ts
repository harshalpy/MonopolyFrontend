import { call, withQuery } from "./client";
import { matchPageSchema, matchEventsSchema, matchDetailSchema } from "@/schemas/matches";

export const listMatches = (page: { limit?: number; before?: string } = {}) =>
    call(withQuery("/api/v1/me/matches", page), matchPageSchema);

export const getMatch = (id: string) =>
    call(`/api/v1/matches/${encodeURIComponent(id)}`, matchDetailSchema).then((r) => r.match);

export const getMatchEvents = (id: string) =>
    call(`/api/v1/matches/${encodeURIComponent(id)}/events`, matchEventsSchema).then(
        (r) => r.events
    );
