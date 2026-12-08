import { ApiError } from "@/lib/api/client";
import { realtimeTicket } from "@/lib/api/rooms";
import { roomSchema, type Room } from "@/schemas/game";
import type { Intent, EngineEvent, GamePayload } from "./game-types";
import { RoomVoice, type VoicePeer, type VoiceSignalData } from "./room-voice";

export interface SeatEmote {
    emote: string;
    key: number;
}

export interface ChatMessage {
    id: string;
    seat: number;
    playerId: string;
    name: string;
    text: string;
    at: string;
}

export type { VoicePeer };

export interface RoomSnapshot {
    status: "connecting" | "open" | "reconnecting" | "closed";
    room: Room | null;
    game: GamePayload | null;
    log: EngineEvent[];
    error: string | null;
    errorCode: string | null;
    blocked: RoomBlock | null;
    emotes: Readonly<Record<number, SeatEmote>>;
    chat: readonly ChatMessage[];
    voice: {
        enabled: boolean;
        muted: boolean;
        peers: readonly VoicePeer[];
    };
}

type RoomBlock = "ROOM_UNAVAILABLE" | "ROOM_KICKED" | "SIGNED_OUT";

const CLOSE_FLOOD = 1008;
const CLOSE_SIGNED_OUT = 4001;
const SIGNED_OUT_MESSAGE = "Your session ended. Log in again to rejoin.";
const SLOW_DOWN_MESSAGE = "Slow down: that was too many moves at once. Reconnecting…";
const CHAT_SIZE = 80;

type Outgoing =
    | { type: "room.join"; code: string }
    | { type: "room.leave" }
    | { type: "room.addBot"; level: "easy" | "normal" | "shark" }
    | { type: "room.removeSeat"; seat: number }
    | { type: "room.moveSeat"; seat: number; team: 0 | 1; swapWith?: number }
    | { type: "room.settings"; settings: Partial<Room["settings"]> }
    | { type: "room.start" }
    | { type: "room.ready"; ready: boolean }
    | { type: "game.emote"; emote: string }
    | { type: "chat.send"; text: string }
    | { type: "voice.join" }
    | { type: "voice.leave" }
    | { type: "voice.mute"; muted: boolean }
    | { type: "voice.signal"; toPlayerId: string; data: VoiceSignalData }
    | { type: "intent"; intent: Intent }
    | { type: "back" };

type Incoming = { type: string; [key: string]: unknown };

const LOG_SIZE = 40;
const OUTBOX_SIZE = 20;
const MAX_DELAY_MS = 10_000;
const LIVE_ONLY: ReadonlySet<Outgoing["type"]> = new Set([
    "intent",
    "game.emote",
    "chat.send",
    "voice.join",
    "voice.leave",
    "voice.mute",
    "voice.signal",
]);

const isJoinRefusal = (code: string, room: Room | null) =>
    code === "ROOM_UNAVAILABLE" || (code === "RATE_LIMITED" && room === null);

export class RoomConnection {
    private socket: WebSocket | null = null;
    private listeners = new Set<() => void>();
    private attempts = 0;
    private floods = 0;
    private stopped = false;
    private emoteKey = 0;
    private chatKey = 0;
    private retryTimer: ReturnType<typeof setTimeout> | null = null;
    private generation = 0;
    private outbox: Outgoing[] = [];
    private voiceSession = new RoomVoice();
    private voicePeers: VoicePeer[] = [];
    private youId: string | null = null;
    private snapshot: RoomSnapshot = {
        status: "connecting",
        room: null,
        game: null,
        log: [],
        error: null,
        errorCode: null,
        blocked: null,
        emotes: {},
        chat: [],
        voice: { enabled: false, muted: false, peers: [] },
    };

    constructor(private readonly code: string) {}

    subscribe = (listener: () => void) => {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    };

    getSnapshot = () => this.snapshot;

    private update(patch: Partial<RoomSnapshot>) {
        this.snapshot = { ...this.snapshot, ...patch };
        for (const listener of this.listeners) listener();
    }

    private publishVoice() {
        this.update({
            voice: {
                enabled: this.voiceSession.enabled,
                muted: this.voiceSession.isMuted,
                peers: this.voicePeers,
            },
        });
    }

    connect() {
        this.stopped = false;
        return this.open();
    }

    private async open() {
        if (this.stopped) return;
        const generation = ++this.generation;
        try {
            const url = await realtimeTicket();
            if (generation !== this.generation || this.stopped) return;
            this.socket?.close();
            const socket = new WebSocket(url);
            this.socket = socket;
            socket.onopen = () => {
                this.attempts = 0;
                this.update({ status: "open", error: null, errorCode: null });
                socket.send(JSON.stringify({ type: "room.join", code: this.code }));
                for (const message of this.outbox.splice(0)) socket.send(JSON.stringify(message));
            };
            socket.onmessage = (event) => this.receive(String(event.data));
            socket.onclose = (event) => this.closed(generation, event.code);
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                this.block("SIGNED_OUT", SIGNED_OUT_MESSAGE);
                return;
            }
            this.update({ error: error instanceof Error ? error.message : "Couldn't connect" });
            this.retry(generation);
        }
    }

    private closed(generation: number, code: number) {
        if (this.stopped || generation !== this.generation) return;
        if (code === CLOSE_SIGNED_OUT) {
            this.block("SIGNED_OUT", SIGNED_OUT_MESSAGE);
            return;
        }
        if (code === CLOSE_FLOOD) {
            this.floods += 1;
            this.attempts = Math.max(this.attempts, this.floods);
            this.update({ error: SLOW_DOWN_MESSAGE, errorCode: "SLOW_DOWN" });
        }
        this.retry(generation);
    }

    private retry(generation: number) {
        if (this.stopped || generation !== this.generation) return;
        this.attempts += 1;
        this.update({ status: "reconnecting" });
        const backoff = Math.min(MAX_DELAY_MS, 500 * 2 ** this.attempts);
        const delay = backoff * (0.75 + Math.random() * 0.5);
        if (this.retryTimer) clearTimeout(this.retryTimer);
        this.retryTimer = setTimeout(() => {
            this.retryTimer = null;
            if (generation === this.generation) void this.open();
        }, delay);
    }

    private receive(raw: string) {
        let message: Incoming;
        try {
            message = JSON.parse(raw) as Incoming;
        } catch {
            return;
        }
        const handler = this.handlers[message.type];
        handler?.(message);
    }

    private readonly handlers: Record<string, (message: Incoming) => void> = {
        "room.state": (message) => {
            const parsed = roomSchema.nullable().safeParse(message.room);
            if (parsed.success) this.update({ room: parsed.data });
            else console.warn("[room.state] ignored; schema mismatch", parsed.error.flatten());
        },
        "game.state": (message) => {
            const game = message as unknown as GamePayload;
            const sameMatch = this.snapshot.game?.matchId === game.matchId;
            const log = [...(sameMatch ? this.snapshot.log : []), ...game.events].slice(-LOG_SIZE);
            this.update({ game, log, error: null, errorCode: null });
        },
        "game.emote": (message) => {
            if (typeof message.seat !== "number" || typeof message.emote !== "string") return;
            const emote = { emote: message.emote, key: ++this.emoteKey };
            this.update({ emotes: { ...this.snapshot.emotes, [message.seat]: emote } });
        },
        "chat.history": (message) => {
            if (!Array.isArray(message.messages)) return;
            const history: ChatMessage[] = [];
            for (const row of message.messages) {
                if (!row || typeof row !== "object") continue;
                const item = row as Record<string, unknown>;
                if (
                    typeof item.seat !== "number" ||
                    typeof item.playerId !== "string" ||
                    typeof item.name !== "string" ||
                    typeof item.text !== "string" ||
                    typeof item.at !== "string"
                )
                    continue;
                history.push({
                    id: typeof item.id === "string" ? item.id : `${item.at}:${++this.chatKey}`,
                    seat: item.seat,
                    playerId: item.playerId,
                    name: item.name,
                    text: item.text,
                    at: item.at,
                });
            }
            const pending = this.snapshot.chat.filter(
                (row) =>
                    row.id.startsWith("local:") &&
                    !history.some(
                        (item) => item.playerId === row.playerId && item.text === row.text
                    )
            );
            this.update({ chat: [...history, ...pending].slice(-CHAT_SIZE) });
        },
        "chat.message": (message) => {
            if (
                typeof message.seat !== "number" ||
                typeof message.playerId !== "string" ||
                typeof message.name !== "string" ||
                typeof message.text !== "string" ||
                typeof message.at !== "string"
            )
                return;
            const next: ChatMessage = {
                id: typeof message.id === "string" ? message.id : `${message.at}:${++this.chatKey}`,
                seat: message.seat,
                playerId: message.playerId,
                name: message.name,
                text: message.text,
                at: message.at,
            };
            if (this.snapshot.chat.some((row) => row.id === next.id)) return;
            const withoutEcho = this.snapshot.chat.filter(
                (row) =>
                    !(
                        row.id.startsWith("local:") &&
                        row.playerId === next.playerId &&
                        row.text === next.text
                    )
            );
            this.update({ chat: [...withoutEcho, next].slice(-CHAT_SIZE) });
        },
        "voice.roster": (message) => {
            if (!Array.isArray(message.peers)) return;
            this.voicePeers = message.peers.filter(isVoicePeer);
            this.voiceSession.syncRoster(this.voicePeers);
            this.publishVoice();
        },
        "voice.signal": (message) => {
            if (typeof message.fromPlayerId !== "string" || typeof message.data !== "object")
                return;
            const to = message.toPlayerId;
            if (to !== "*" && to !== this.youId) return;
            const data = message.data as VoiceSignalData;
            if (!data || typeof data.kind !== "string") return;
            void this.voiceSession.handleSignal(message.fromPlayerId, data);
        },
        "room.kicked": () => this.block("ROOM_KICKED"),
        "error": (message) => {
            const code = String(message.code);
            const text = String(message.message);
            if (code === "ROOM_KICKED") this.block("ROOM_KICKED");
            else if (isJoinRefusal(code, this.snapshot.room)) this.block("ROOM_UNAVAILABLE", text);
            else this.update({ error: text, errorCode: code });
        },
    };

    private block(code: RoomBlock, message: string | null = null) {
        this.close();
        this.update({ blocked: code, error: message, errorCode: code });
    }

    send(message: Outgoing) {
        if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message));
        else if (!LIVE_ONLY.has(message.type))
            this.outbox = [...this.outbox, message].slice(-OUTBOX_SIZE);
    }

    setYouId(youId: string) {
        this.youId = youId;
    }

    sendChat(text: string) {
        const trimmed = text.trim();
        if (!trimmed) return;
        const optimistic = this.optimisticChat(trimmed);
        if (optimistic)
            this.update({ chat: [...this.snapshot.chat, optimistic].slice(-CHAT_SIZE) });
        this.send({ type: "chat.send", text: trimmed });
    }

    private optimisticChat(text: string): ChatMessage | null {
        if (!this.youId) return null;
        const seat = this.snapshot.room?.seats.find((s) => s.playerId === this.youId);
        const gameSeat = this.snapshot.game?.seats.find((s) => s.playerId === this.youId);
        return {
            id: `local:${++this.chatKey}`,
            seat: seat?.seat ?? gameSeat?.seat ?? 0,
            playerId: this.youId,
            name: seat?.name ?? gameSeat?.name ?? "You",
            text,
            at: new Date().toISOString(),
        };
    }

    async joinVoice(youId: string) {
        this.youId = youId;
        this.voiceSession.bind(
            youId,
            (toPlayerId, data) => this.send({ type: "voice.signal", toPlayerId, data }),
            () => this.publishVoice()
        );
        await this.voiceSession.enable();
        this.send({ type: "voice.join" });
        this.publishVoice();
    }

    async leaveVoice() {
        await this.voiceSession.disable();
        this.send({ type: "voice.leave" });
        this.publishVoice();
    }

    setVoiceMuted(muted: boolean) {
        this.voiceSession.setMuted(muted);
        this.send({ type: "voice.mute", muted });
        this.publishVoice();
    }

    clearError() {
        this.update({ error: null, errorCode: null });
    }

    leave() {
        if (this.voiceSession.enabled) void this.voiceSession.disable();
        if (this.socket?.readyState === WebSocket.OPEN && this.snapshot.room?.status === "lobby")
            this.socket.send(JSON.stringify({ type: "room.leave" }));
        this.close();
    }

    close() {
        this.stopped = true;
        this.generation += 1;
        if (this.retryTimer) clearTimeout(this.retryTimer);
        this.retryTimer = null;
        void this.voiceSession.disable();
        this.socket?.close();
        this.socket = null;
        this.update({ status: "closed" });
    }
}

function isVoicePeer(value: unknown): value is VoicePeer {
    if (typeof value !== "object" || value === null) return false;
    const row = value as Record<string, unknown>;
    return (
        typeof row.playerId === "string" &&
        typeof row.seat === "number" &&
        typeof row.muted === "boolean"
    );
}
