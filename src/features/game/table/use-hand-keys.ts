"use client";

import { useState } from "react";
import type { Intent } from "../game-types";
import { isControl, useShortcuts, type Shortcut } from "./shortcuts";

type PlayKey = "bank" | "lay" | "use";

const PLAYS: Record<PlayKey, readonly Intent["kind"][]> = {
    bank: ["bank"],
    lay: ["lay"],
    use: ["action", "rent"],
};

const CANT: Record<PlayKey, string> = {
    bank: "can't be banked right now.",
    lay: "can't be laid as a property right now.",
    use: "has no action to play right now.",
};

type HandKeysOptions = {
    hand: readonly string[];
    optionsFor: (cardId: string) => Intent[];
    nameOf: (cardId: string) => string;
    choose: (cardId: string) => void;
    openChoices: (cardId: string) => void;
    onIntent: (intent: Intent) => void;
};

const handCardButton = (cardId: string) =>
    document.querySelector<HTMLButtonElement>(`[data-hand-card="${CSS.escape(cardId)}"] button`);

const inHand = (target: EventTarget | null): target is HTMLElement =>
    target instanceof HTMLElement && target.closest("[data-hand-card]") !== null;

function blurHand() {
    const active = document.activeElement;
    if (inHand(active)) active.blur();
}

const needsChoice = (intent: Intent) =>
    intent.kind === "rent" || (intent.kind === "action" && intent.targetSeat !== undefined);

export function useHandKeys(options: HandKeysOptions) {
    const { hand, optionsFor, nameOf, choose, openChoices, onIntent } = options;
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [inspectId, setInspectId] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const selected = selectedId !== null && hand.includes(selectedId) ? selectedId : null;

    function select(cardId: string | undefined) {
        if (cardId === undefined) return false;
        setSelectedId(cardId);
        setNotice(null);
        const button = handCardButton(cardId);
        if (button && !button.disabled) button.focus();
        else blurHand();
        return true;
    }

    function move(step: -1 | 1) {
        const at = selected === null ? -1 : hand.indexOf(selected);
        const next = at === -1 ? (step > 0 ? 0 : hand.length - 1) : at + step;
        return select(hand[(next + hand.length) % hand.length]);
    }

    function play(key: PlayKey, cardId: string) {
        const matches = optionsFor(cardId).filter((o) => PLAYS[key].includes(o.kind));
        const only = matches.length === 1 ? matches[0] : undefined;
        if (only && !needsChoice(only)) onIntent(only);
        else if (matches.length > 0) openChoices(cardId);
        else setNotice(`${nameOf(cardId)} ${CANT[key]}`);
        return true;
    }

    function cancel() {
        if (selected === null && notice === null) return false;
        setSelectedId(null);
        setNotice(null);
        blurHand();
        return true;
    }

    function onCard(shortcut: Shortcut, event: KeyboardEvent, cardId: string) {
        const elsewhere = isControl(event.target) && !inHand(event.target);
        switch (shortcut.kind) {
            case "bank":
            case "lay":
            case "use":
                return play(shortcut.kind, cardId);
            case "inspect":
                if (elsewhere) return false;
                setInspectId(cardId);
                return true;
            case "confirm":
                if (isControl(event.target)) return false;
                choose(cardId);
                return true;
            default:
                return false;
        }
    }

    useShortcuts((shortcut, event) => {
        if (shortcut.kind === "select") return select(hand[shortcut.index]);
        if (shortcut.kind === "move") return hand.length > 0 && move(shortcut.step);
        if (shortcut.kind === "cancel") return cancel();
        return selected !== null && onCard(shortcut, event, selected);
    });

    return { selected, notice, inspectId, closeInspect: () => setInspectId(null) };
}
