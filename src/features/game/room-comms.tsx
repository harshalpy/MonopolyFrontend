"use client";

import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";
import { LOBBY_PANEL } from "./lobby-panel";
import { PRIMARY_BUTTON } from "@/features/auth/auth-styles";
import type { RoomConnection, ChatMessage, VoicePeer } from "./room-connection";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import {
    MicIcon,
    MicOffIcon,
    MessageCircleIcon,
    PhoneOffIcon,
    SendIcon,
    XIcon,
} from "lucide-react";

type RoomCommsProps = {
    connection: RoomConnection;
    youId: string;
    /** In-match: circular toggle + fixed right drawer (escapes table overflow). */
    compact?: boolean;
    className?: string;
};

const CHAT_ERROR_CODES = new Set([
    "RATE_LIMITED",
    "FORBIDDEN",
    "VALIDATION_ERROR",
    "INTERNAL_ERROR",
]);

function chatErrorOf(snapshot: ReturnType<RoomConnection["getSnapshot"]>) {
    return snapshot.errorCode && CHAT_ERROR_CODES.has(snapshot.errorCode) ? snapshot.error : null;
}

function useClientMounted() {
    return useSyncExternalStore(
        () => () => {},
        () => true,
        () => false
    );
}

export function RoomComms({ connection, youId, compact = false, className }: RoomCommsProps) {
    if (compact)
        return <CompactRoomComms connection={connection} youId={youId} className={className} />;
    return <LobbyRoomComms connection={connection} youId={youId} className={className} />;
}

function LobbyRoomComms({
    connection,
    youId,
    className,
}: {
    connection: RoomConnection;
    youId: string;
    className?: string;
}) {
    const panel = useChatPanel({ connection, youId, compact: false });
    return <div className={cn("flex h-full min-h-[22rem]", className)}>{panel}</div>;
}

function CompactRoomComms({
    connection,
    youId,
    className,
}: {
    connection: RoomConnection;
    youId: string;
    className?: string;
}) {
    const snapshot = useConnection(connection);
    const [open, setOpen] = useState(false);
    const mounted = useClientMounted();
    const titleId = useId();
    const panel = useChatPanel({
        connection,
        youId,
        compact: true,
        open,
        titleId,
        onClose: () => setOpen(false),
    });

    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const drawer =
        open && mounted
            ? createPortal(
                  <div className="pointer-events-none fixed inset-0 z-[80]">
                      <button
                          type="button"
                          aria-label="Close chat panel"
                          className="pointer-events-auto absolute inset-0 bg-black/50 backdrop-blur-[2px]"
                          onClick={() => setOpen(false)}
                      />
                      <aside
                          className="pointer-events-auto absolute inset-y-0 right-0 flex w-[min(100vw,24rem)] max-w-full flex-col p-3 sm:p-4"
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby={titleId}
                      >
                          <div className="flex min-h-0 flex-1 flex-col">{panel}</div>
                      </aside>
                  </div>,
                  document.body
              )
            : null;

    return (
        <div className={cn("relative shrink-0", className)}>
            {drawer}
            <button
                type="button"
                className={cn(
                    "relative inline-flex size-9 items-center justify-center rounded-full border transition",
                    open
                        ? "border-gold/55 bg-gold/15 text-gold shadow-[0_0_22px_rgb(232_182_90/30%)]"
                        : "border-white/20 bg-black/70 text-white hover:border-gold/45 hover:text-gold"
                )}
                aria-label={open ? "Close chat and voice" : "Open chat and voice"}
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
            >
                <MessageCircleIcon className="size-4" strokeWidth={2.25} />
                {!open && snapshot.chat.length > 0 ? (
                    <span
                        aria-hidden="true"
                        className="absolute top-0.5 right-0.5 size-2 rounded-full bg-gold ring-2 ring-black"
                    />
                ) : null}
            </button>
        </div>
    );
}

function useChatPanel({
    connection,
    youId,
    compact,
    open = true,
    titleId: titleIdProp,
    onClose,
}: {
    connection: RoomConnection;
    youId: string;
    compact: boolean;
    open?: boolean;
    titleId?: string;
    onClose?: () => void;
}) {
    const snapshot = useConnection(connection);
    const [draft, setDraft] = useState("");
    const [voiceError, setVoiceError] = useState<string | null>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const generatedId = useId();
    const titleId = titleIdProp ?? generatedId;
    const voice = snapshot.voice;
    const onVoice = voice.enabled;

    useEffect(() => {
        connection.setYouId(youId);
    }, [connection, youId]);

    useEffect(() => {
        const el = scroller.current;
        if (!el || !open) return;
        el.scrollTop = el.scrollHeight;
    }, [snapshot.chat.length, open]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    async function toggleVoice() {
        setVoiceError(null);
        try {
            if (onVoice) await connection.leaveVoice();
            else await connection.joinVoice(youId);
        } catch (error) {
            setVoiceError(error instanceof Error ? error.message : "Couldn't reach the microphone");
        }
    }

    function sendChat() {
        const text = draft.trim();
        if (!text) return;
        connection.setYouId(youId);
        connection.clearError();
        connection.sendChat(text);
        setDraft("");
        inputRef.current?.focus();
    }

    return (
        <ChatPanel
            titleId={titleId}
            compact={compact}
            draft={draft}
            setDraft={setDraft}
            canSend={draft.trim().length > 0}
            chat={snapshot.chat}
            youId={youId}
            voiceError={voiceError}
            chatError={chatErrorOf(snapshot)}
            onVoice={onVoice}
            voiceMuted={voice.muted}
            peers={voice.peers}
            scroller={scroller}
            inputRef={inputRef}
            onClose={onClose}
            onToggleVoice={toggleVoice}
            onMute={() => connection.setVoiceMuted(!voice.muted)}
            onSend={sendChat}
        />
    );
}

function ChatPanel({
    titleId,
    compact,
    draft,
    setDraft,
    canSend,
    chat,
    youId,
    voiceError,
    chatError,
    onVoice,
    voiceMuted,
    peers,
    scroller,
    inputRef,
    onClose,
    onToggleVoice,
    onMute,
    onSend,
}: {
    titleId: string;
    compact: boolean;
    draft: string;
    setDraft: (value: string) => void;
    canSend: boolean;
    chat: readonly ChatMessage[];
    youId: string;
    voiceError: string | null;
    chatError: string | null;
    onVoice: boolean;
    voiceMuted: boolean;
    peers: readonly VoicePeer[];
    scroller: React.RefObject<HTMLDivElement | null>;
    inputRef: React.RefObject<HTMLInputElement | null>;
    onClose?: (() => void) | undefined;
    onToggleVoice: () => void;
    onMute: () => void;
    onSend: () => void;
}) {
    return (
        <section
            className={cn(
                LOBBY_PANEL,
                "flex min-h-0 flex-1 flex-col overflow-hidden",
                compact ? "h-full shadow-[0_24px_80px_rgb(0_0_0/75%)]" : "h-full min-h-[22rem]"
            )}
            aria-label="Table chat"
        >
            <div
                aria-hidden="true"
                className="absolute inset-x-10 top-0 z-10 h-px bg-linear-to-r from-transparent via-gold/50 to-transparent"
            />
            <header className="relative flex shrink-0 items-start justify-between gap-3 px-5 pt-5 pb-3">
                <div className="grid gap-0.5">
                    <p className="text-[0.65rem] font-semibold tracking-[0.28em] text-gold uppercase">
                        Live table
                    </p>
                    <h2 id={titleId} className="text-lg font-semibold tracking-tight">
                        Chat & voice
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Stays in this room · not saved after you leave
                    </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                    <VoiceToggle
                        on={onVoice}
                        muted={voiceMuted}
                        onToggle={onToggleVoice}
                        onMute={onMute}
                    />
                    {onClose ? (
                        <button
                            type="button"
                            className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 text-muted-foreground transition hover:border-white/20 hover:bg-white/5 hover:text-foreground"
                            aria-label="Close chat"
                            onClick={onClose}
                        >
                            <XIcon className="size-4" />
                        </button>
                    ) : null}
                </div>
            </header>

            {voiceError ? (
                <p className="mx-5 mb-2 shrink-0 rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-xs text-coral">
                    {voiceError}
                </p>
            ) : null}
            {chatError ? (
                <p className="mx-5 mb-2 shrink-0 rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-xs text-coral">
                    {chatError}
                </p>
            ) : null}
            {onVoice ? (
                <div className="mx-5 mb-2 shrink-0">
                    <VoiceStrip peers={peers} youId={youId} />
                </div>
            ) : null}

            <div
                ref={scroller}
                className="min-h-[10rem] flex-1 overflow-y-auto px-5 pb-2"
                role="log"
                aria-live="polite"
                aria-relevant="additions"
            >
                {chat.length === 0 ? (
                    <EmptyChat />
                ) : (
                    <ul className="grid content-start gap-3 py-1">
                        {chat.map((message) => (
                            <li key={message.id}>
                                <ChatBubble message={message} yours={message.playerId === youId} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <form
                className="relative shrink-0 border-t border-white/[0.07] bg-black/25 p-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    onSend();
                }}
            >
                <div className="flex items-end gap-2">
                    <label className="sr-only" htmlFor="table-chat-input">
                        Message the table
                    </label>
                    <input
                        ref={inputRef}
                        id="table-chat-input"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        maxLength={200}
                        placeholder="Message the table…"
                        autoComplete="off"
                        className="h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-black/50 px-3.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-gold/45 focus:ring-1 focus:ring-gold/25"
                    />
                    <button
                        type="submit"
                        disabled={!canSend}
                        className={cn(
                            PRIMARY_BUTTON,
                            "inline-flex size-11 w-11 shrink-0 items-center justify-center p-0 disabled:opacity-40"
                        )}
                        aria-label="Send message"
                    >
                        <SendIcon className="size-4" />
                    </button>
                </div>
            </form>
        </section>
    );
}

function EmptyChat() {
    return (
        <div className="grid h-full min-h-40 place-content-center gap-3 px-2 py-8 text-center">
            <span
                aria-hidden="true"
                className="mx-auto grid size-12 place-items-center rounded-2xl border border-gold/25 bg-gold/10 text-gold shadow-[0_0_28px_rgb(232_182_90/18%)]"
            >
                <MessageCircleIcon className="size-5" />
            </span>
            <div className="grid gap-1">
                <p className="font-semibold tracking-tight">Open the table talk</p>
                <p className="mx-auto max-w-[14rem] text-sm leading-relaxed text-muted-foreground">
                    Say hi, call a bluff, or join voice - messages stay with this room only.
                </p>
            </div>
        </div>
    );
}

function VoiceToggle({
    on,
    muted,
    onToggle,
    onMute,
}: {
    on: boolean;
    muted: boolean;
    onToggle: () => void;
    onMute: () => void;
}) {
    if (!on)
        return (
            <button
                type="button"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-muted-foreground transition hover:border-gold/40 hover:bg-gold/10 hover:text-gold"
                aria-label="Join voice"
                onClick={onToggle}
            >
                <MicIcon className="size-3.5" />
                Voice
            </button>
        );
    return (
        <div className="flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 p-0.5">
            <button
                type="button"
                className={cn(
                    "inline-flex size-8 items-center justify-center rounded-full transition",
                    muted ? "bg-coral/20 text-coral" : "bg-gold/20 text-gold"
                )}
                aria-label={muted ? "Unmute mic" : "Mute mic"}
                onClick={onMute}
            >
                {muted ? <MicOffIcon className="size-3.5" /> : <MicIcon className="size-3.5" />}
            </button>
            <button
                type="button"
                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
                aria-label="Leave voice"
                onClick={onToggle}
            >
                <PhoneOffIcon className="size-3.5" />
            </button>
        </div>
    );
}

function VoiceStrip({ peers, youId }: { peers: readonly VoicePeer[]; youId: string }) {
    const others = peers.filter((p) => p.playerId !== youId);
    const youMuted = peers.some((p) => p.playerId === youId && p.muted);
    return (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald/25 bg-emerald/10 px-3 py-2 text-xs text-emerald">
            <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald/60 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald" />
            </span>
            <span className="font-semibold">Voice live</span>
            <span className="text-emerald/80">
                {others.length
                    ? `${others.length} other${others.length === 1 ? "" : "s"} on`
                    : "waiting for others"}
                {youMuted ? " · you’re muted" : ""}
            </span>
        </div>
    );
}

function ChatBubble({ message, yours }: { message: ChatMessage; yours: boolean }) {
    return (
        <div
            className={cn(
                "grid max-w-[92%] gap-1",
                yours ? "ml-auto justify-items-end" : "mr-auto"
            )}
        >
            <p className="px-1 text-[0.65rem] font-semibold tracking-wide text-muted-foreground uppercase">
                {yours ? "You" : message.name}
            </p>
            <p
                className={cn(
                    "rounded-2xl px-3.5 py-2 text-sm leading-snug break-words shadow-[0_8px_20px_rgb(0_0_0/25%)]",
                    yours
                        ? "rounded-br-md bg-linear-to-b from-[#f6d892]/25 to-[#d69d3f]/15 text-gold ring-1 ring-gold/25"
                        : "rounded-bl-md bg-white/[0.07] text-foreground ring-1 ring-white/10"
                )}
            >
                {message.text}
            </p>
        </div>
    );
}

function useConnection(connection: RoomConnection) {
    return useSyncExternalStore(
        connection.subscribe,
        connection.getSnapshot,
        connection.getSnapshot
    );
}
