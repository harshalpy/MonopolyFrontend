"use client";

import { useEffect, useRef } from "react";
import { sfxEnabled } from "../background-music";
import type { EngineEvent, GamePayload } from "../game-types";

type Sfx = "deal" | "draw" | "turn" | "play" | "bank" | "lay";

const SFX_ORDER: readonly Sfx[] = ["deal", "draw", "turn", "play", "bank", "lay"];
const PLAY_EVENTS = new Set(["action.played", "rent.charged", "veto.played"]);
const LAY_EVENTS = new Set(["property.laid", "bank.placed"]);
/** Match visual deal stagger in use-table-motion.ts */
const DEAL_STAGGER_S = 0.13;

type AudioContextCtor = typeof AudioContext;

let context: AudioContext | null = null;

function AudioContextClass(): AudioContextCtor | null {
    if (typeof window === "undefined") return null;
    const fromWindow = window as Window & { webkitAudioContext?: AudioContextCtor };
    return window.AudioContext ?? fromWindow.webkitAudioContext ?? null;
}

function audio() {
    const Ctor = AudioContextClass();
    if (!Ctor) return null;
    context ??= new Ctor();
    return context;
}

function withAudio(play: (ctx: AudioContext) => void) {
    const ctx = audio();
    if (!ctx) return;
    const run = () => {
        if (ctx.state === "running") play(ctx);
    };
    if (ctx.state === "running") {
        play(ctx);
        return;
    }
    void ctx
        .resume()
        .then(run)
        .catch(() => undefined);
}

type Tone = {
    hz: number;
    at: number;
    duration: number;
    peak: number;
    type?: OscillatorType;
};

function tone(ctx: AudioContext, { hz, at, duration, peak, type = "sine" }: Tone) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.012);
    gain.gain.linearRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + duration + 0.02);
}

function playTurn() {
    withAudio((ctx) => {
        const start = ctx.currentTime;
        tone(ctx, { hz: 880, at: start, duration: 0.11, peak: 0.2, type: "square" });
        tone(ctx, { hz: 1174.7, at: start + 0.1, duration: 0.16, peak: 0.16, type: "square" });
    });
}

function playCard() {
    withAudio((ctx) => {
        const start = ctx.currentTime;
        tone(ctx, { hz: 520, at: start, duration: 0.08, peak: 0.22, type: "triangle" });
        tone(ctx, { hz: 780, at: start + 0.05, duration: 0.1, peak: 0.16, type: "triangle" });
    });
}

function playBank() {
    withAudio((ctx) => {
        const start = ctx.currentTime;
        tone(ctx, { hz: 980, at: start, duration: 0.12, peak: 0.18, type: "triangle" });
        tone(ctx, { hz: 1470, at: start + 0.04, duration: 0.1, peak: 0.14, type: "triangle" });
    });
}

function playLay() {
    withAudio((ctx) => {
        const start = ctx.currentTime;
        tone(ctx, { hz: 240, at: start, duration: 0.1, peak: 0.2 });
        tone(ctx, { hz: 180, at: start + 0.03, duration: 0.14, peak: 0.14, type: "triangle" });
    });
}

function flick(ctx: AudioContext, at: number, peak = 0.14) {
    tone(ctx, { hz: 640, at, duration: 0.055, peak, type: "triangle" });
    tone(ctx, { hz: 980, at: at + 0.02, duration: 0.07, peak: peak * 0.7, type: "square" });
}

function playDeal() {
    withAudio((ctx) => {
        const start = ctx.currentTime;
        // Opening shuffle scrape, then a ring of flicks as the hand lands.
        tone(ctx, { hz: 160, at: start, duration: 0.12, peak: 0.1, type: "sawtooth" });
        tone(ctx, { hz: 220, at: start + 0.04, duration: 0.1, peak: 0.08, type: "triangle" });
        for (let i = 0; i < 5; i++) flick(ctx, start + 0.1 + i * DEAL_STAGGER_S, 0.15);
    });
}

function playDraw() {
    withAudio((ctx) => {
        const start = ctx.currentTime;
        flick(ctx, start, 0.16);
        flick(ctx, start + DEAL_STAGGER_S, 0.12);
    });
}

const PLAY: Record<Sfx, () => void> = {
    deal: playDeal,
    draw: playDraw,
    turn: playTurn,
    play: playCard,
    bank: playBank,
    lay: playLay,
};

function drawnCount(event: EngineEvent) {
    if (typeof event.count === "number") return event.count;
    return Array.isArray(event.cardIds) ? event.cardIds.length : 0;
}

function hasDealBatch(events: EngineEvent[]) {
    const draws = events.filter((event) => event.type === "cards.drawn");
    if (draws.length === 0) return false;
    // Opening deal hits every seat; a turn draw is usually one seat.
    const seats = new Set(draws.map((event) => event.seat));
    return seats.size > 1 || draws.some((event) => drawnCount(event) >= 4);
}

function eventSfx(event: EngineEvent, you: number): Sfx | null {
    if (event.type === "cards.drawn") {
        if (event.seat !== you) return null;
        return "draw";
    }
    if (event.seat !== you) return null;
    if (event.type === "turn.started") return "turn";
    if (event.type === "card.banked" || event.type === "upgrade.banked") return "bank";
    if (LAY_EVENTS.has(event.type)) return "lay";
    if (PLAY_EVENTS.has(event.type)) return "play";
    return null;
}

function yourTurnBegan(game: GamePayload, previous: GamePayload): boolean {
    const you = game.view.you.seat;
    const now = game.view.turn?.seat;
    const was = previous.view.turn?.seat;
    if (game.view.phase !== "playing" || now !== you) return false;
    return was !== you || previous.view.phase !== "playing";
}

export function tableSfxOf(game: GamePayload, previous: GamePayload | null): Sfx[] {
    const found = new Set<Sfx>();
    // New match (or first table paint): celebrate the opening deal when present.
    if (!previous || previous.matchId !== game.matchId) {
        if (hasDealBatch(game.events)) found.add("deal");
        return SFX_ORDER.filter((name) => found.has(name));
    }
    if (game.view.seq <= previous.view.seq) return [];
    const you = game.view.you.seat;
    if (hasDealBatch(game.events)) found.add("deal");
    for (const event of game.events) {
        const cue = eventSfx(event, you);
        if (cue === "draw" && found.has("deal")) continue;
        if (cue) found.add(cue);
    }
    if (yourTurnBegan(game, previous)) found.add("turn");
    return SFX_ORDER.filter((name) => found.has(name));
}

export function useTableSfx(game: GamePayload) {
    const previous = useRef<GamePayload | null>(null);

    useEffect(() => {
        const unlock = () => {
            const ctx = audio();
            if (!ctx) return;
            if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
        };
        unlock();
        window.addEventListener("pointerdown", unlock);
        window.addEventListener("keydown", unlock);
        return () => {
            window.removeEventListener("pointerdown", unlock);
            window.removeEventListener("keydown", unlock);
        };
    }, []);

    useEffect(() => {
        const cues = tableSfxOf(game, previous.current);
        previous.current = game;
        if (!sfxEnabled()) return;
        for (const cue of cues) PLAY[cue]();
    }, [game]);
}
