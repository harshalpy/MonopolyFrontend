"use client";

import { cn } from "@/lib/utils";
import { SmileIcon } from "lucide-react";
import { createPortal } from "react-dom";
import type { SeatEmote } from "../room-connection";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    useRef,
    useState,
    useEffect,
    useContext,
    createContext,
    type CSSProperties,
    type ReactNode,
} from "react";

export interface TableEmotes {
    options: readonly string[];
    cooldownMs: number;
    bySeat: Readonly<Record<number, SeatEmote>>;
    send: (emote: string) => void;
}

const EmoteContext = createContext<TableEmotes | null>(null);

export function EmoteProvider({
    value,
    children,
}: {
    value: TableEmotes | null;
    children: ReactNode;
}) {
    return <EmoteContext.Provider value={value}>{children}</EmoteContext.Provider>;
}

const FACES: Record<string, { glyph: string; label: string }> = {
    gg: { glyph: "🤝", label: "Good game" },
    nice: { glyph: "👏", label: "Nice" },
    oops: { glyph: "😬", label: "Oops" },
    wow: { glyph: "😮", label: "Wow" },
    thinking: { glyph: "🤔", label: "Thinking" },
    laugh: { glyph: "😂", label: "Haha" },
};

const emoteFace = (id: string) => FACES[id] ?? { glyph: "💬", label: id };

function useCooldown(cooldownMs: number) {
    const [cooling, setCooling] = useState(false);
    useEffect(() => {
        if (!cooling) return;
        const id = setTimeout(() => setCooling(false), cooldownMs);
        return () => clearTimeout(id);
    }, [cooling, cooldownMs]);
    return { cooling, start: () => setCooling(cooldownMs > 0) };
}

export function EmotePicker({ className }: { className?: string }) {
    const emotes = useContext(EmoteContext);
    const [open, setOpen] = useState(false);
    const { cooling, start } = useCooldown(emotes?.cooldownMs ?? 0);
    if (!emotes || emotes.options.length === 0) return null;
    function send(id: string) {
        emotes?.send(id);
        setOpen(false);
        start();
    }
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={cooling ? "Emotes (cooling down)" : "Send an emote"}
                    disabled={cooling}
                    className={cn(
                        "inline-flex size-8 items-center justify-center rounded-full border border-white/10 bg-black/40 text-muted-foreground transition hover:border-gold/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none disabled:opacity-40",
                        className
                    )}
                >
                    <SmileIcon className="size-4" aria-hidden="true" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-auto border border-white/10 bg-[#0b0b0b]/95 p-2 backdrop-blur-xl"
            >
                <div role="group" aria-label="Emotes" className="grid grid-cols-3 gap-1.5">
                    {emotes.options.map((id) => {
                        const face = emoteFace(id);
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => send(id)}
                                className="grid justify-items-center gap-0.5 rounded-lg px-3 py-2 text-xs text-muted-foreground transition hover:bg-white/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
                            >
                                <span aria-hidden="true" className="text-2xl leading-none">
                                    {face.glyph}
                                </span>
                                {face.label}
                            </button>
                        );
                    })}
                </div>
            </PopoverContent>
        </Popover>
    );
}

function emoteArc(key: number, originX: number): CSSProperties {
    const drift = ((key * 47) % 57) - 28;
    const edge = 96;
    const viewW = typeof window === "undefined" ? 1280 : window.innerWidth;
    // Drift away from the near screen edge so left-seat reactions aren't clipped off.
    const x = originX < edge ? Math.abs(drift) : originX > viewW - edge ? -Math.abs(drift) : drift;
    const rise = -72 - ((key * 31) % 28);
    return {
        "--emote-x": `${x}px`,
        "--emote-rise": `${rise}px`,
    } as CSSProperties;
}

function useBubbleOrigin(activeKey: number | null) {
    const anchorRef = useRef<HTMLSpanElement>(null);
    const [origin, setOrigin] = useState<{ key: number; x: number; y: number } | null>(null);

    useEffect(() => {
        if (activeKey === null) return;
        // Snapshot once so overflow scroll on the table doesn't re-stick the bubble to the seat.
        const frame = requestAnimationFrame(() => {
            const el = anchorRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            setOrigin({ key: activeKey, x: rect.left + rect.width / 2, y: rect.top });
        });
        return () => cancelAnimationFrame(frame);
    }, [activeKey]);

    return {
        anchorRef,
        origin: activeKey !== null && origin?.key === activeKey ? origin : null,
    };
}

export function EmoteBubble({ seat, name }: { seat: number; name: string }) {
    const emote = useContext(EmoteContext)?.bySeat[seat];
    const { anchorRef, origin } = useBubbleOrigin(emote?.key ?? null);
    const face = emote ? emoteFace(emote.emote) : null;
    const arc = emote && origin ? emoteArc(emote.key, origin.x) : null;

    return (
        <>
            <span
                ref={anchorRef}
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
            />
            {emote && face && arc && origin
                ? createPortal(
                      <span
                          className="pointer-events-none fixed z-[60]"
                          style={{
                              left: Math.min(
                                  Math.max(origin.x, 56),
                                  (typeof window === "undefined" ? 1280 : window.innerWidth) - 56
                              ),
                              top: Math.max(origin.y, 48),
                              transform: "translate(-50%, -100%)",
                          }}
                      >
                          <span
                              key={emote.key}
                              role="status"
                              aria-label={`${name}: ${face.label}`}
                              style={arc}
                              className="animate-emote-bubble flex items-center gap-2 rounded-full border border-white/15 bg-black/85 px-3.5 py-2 text-base whitespace-nowrap shadow-[0_10px_28px_-8px_rgb(0_0_0/80%)]"
                          >
                              <span aria-hidden="true" className="text-2xl leading-none">
                                  {face.glyph}
                              </span>
                              <span className="text-sm font-semibold">{face.label}</span>
                          </span>
                      </span>,
                      document.body
                  )
                : null}
        </>
    );
}
