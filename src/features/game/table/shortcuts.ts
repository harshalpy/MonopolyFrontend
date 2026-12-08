"use client";

import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";

export type Shortcut =
    | { kind: "select"; index: number }
    | { kind: "move"; step: -1 | 1 }
    | { kind: "bank" | "lay" | "use" | "endTurn" | "inspect" | "confirm" | "cancel" | "help" };

export const SHORTCUT_HELP = [
    { keys: "1 – 7", label: "Select a card in your hand" },
    { keys: "← →", label: "Move between cards" },
    { keys: "B", label: "Bank the selected card" },
    { keys: "L", label: "Lay it as a property" },
    { keys: "U", label: "Use it (action or rent)" },
    { keys: "Enter", label: "Play the selected card" },
    { keys: "Space", label: "Inspect the selected card" },
    { keys: "E", label: "End your turn" },
    { keys: "Esc", label: "Cancel the selection" },
    { keys: "Arrows + Enter", label: "Choose a target in a play" },
    { keys: "Ctrl/⌘ + Z", label: "Step back while choosing a target" },
    { keys: "?", label: "Show these shortcuts" },
] as const;

const LETTERS: Record<string, Shortcut> = {
    b: { kind: "bank" },
    l: { kind: "lay" },
    u: { kind: "use" },
    e: { kind: "endTurn" },
};

const KEYS: Record<string, Shortcut> = {
    "ArrowLeft": { kind: "move", step: -1 },
    "ArrowRight": { kind: "move", step: 1 },
    " ": { kind: "inspect" },
    "Enter": { kind: "confirm" },
    "Escape": { kind: "cancel" },
    "?": { kind: "help" },
};

type KeyInfo = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">;

export function shortcutFor({ key, ctrlKey, metaKey, altKey }: KeyInfo): Shortcut | null {
    if (ctrlKey || metaKey || altKey) return null;
    if (/^[1-7]$/.test(key)) return { kind: "select", index: Number(key) - 1 };
    return LETTERS[key.toLowerCase()] ?? KEYS[key] ?? null;
}

const TYPING = new Set(["INPUT", "TEXTAREA", "SELECT"]);
const OVERLAYS = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

export function keysOwnedElsewhere(target: EventTarget | null) {
    if (target instanceof HTMLElement) {
        if (TYPING.has(target.tagName) || target.isContentEditable) return true;
        if (target.closest(OVERLAYS)) return true;
    }
    return document.querySelector(`:is(${OVERLAYS})[data-state="open"]`) !== null;
}

export function isControl(target: EventTarget | null) {
    return target instanceof HTMLElement && target.closest("button, a, [role='button']") !== null;
}

export function useShortcuts(handle: (shortcut: Shortcut, event: KeyboardEvent) => boolean) {
    const latest = useRef(handle);
    useEffect(() => {
        latest.current = handle;
    });
    useEffect(() => {
        let swallowSpace = false;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.defaultPrevented || keysOwnedElsewhere(event.target)) return;
            const shortcut = shortcutFor(event);
            if (!shortcut || !latest.current(shortcut, event)) return;
            event.preventDefault();
            swallowSpace = event.key === " ";
        };
        const onKeyUp = (event: KeyboardEvent) => {
            if (event.key !== " " || !swallowSpace) return;
            swallowSpace = false;
            event.preventDefault();
        };
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("keyup", onKeyUp);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("keyup", onKeyUp);
        };
    }, []);
}

const ARROW_STEP: Record<string, number> = {
    ArrowLeft: -1,
    ArrowUp: -1,
    ArrowRight: 1,
    ArrowDown: 1,
};

export function moveOptionFocus(event: ReactKeyboardEvent<HTMLElement>) {
    const step = ARROW_STEP[event.key];
    if (step === undefined) return;
    const options = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-option]")];
    if (options.length === 0) return;
    const at = options.findIndex((option) => option === document.activeElement);
    const next = at === -1 ? (step > 0 ? 0 : options.length - 1) : at + step;
    options[(next + options.length) % options.length]?.focus();
    event.preventDefault();
}
