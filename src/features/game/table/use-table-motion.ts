"use client";

import { useLayoutEffect } from "react";
import type { EngineEvent, GamePayload } from "../game-types";

const DEAL_MS = 520;
const STAGGER_MS = 130;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const TO_PILE = new Set(["action.played", "rent.charged", "veto.played"]);
const TO_BOX = new Set(["card.banked", "property.laid", "set.upgraded", "upgrade.banked"]);
const IN_PLACE = new Set(["bank.placed", "wild.moved", "upgrade.moved"]);

const centre = (rect: DOMRect) => ({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
});

function flyIn(element: Element, from: DOMRect, delay: number) {
    const to = element.getBoundingClientRect();
    if (to.width === 0) return;
    element.getAnimations().forEach((anim) => anim.cancel());
    const a = centre(from);
    const b = centre(to);
    const scale = Math.max(0.55, Math.min(1.25, from.width / to.width));
    const anim = element.animate(
        [
            {
                transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${scale}) rotate(-10deg)`,
                opacity: 0.35,
            },
            { transform: "none", opacity: 1 },
        ],
        { duration: DEAL_MS, delay, easing: EASE, fill: "both" }
    );
    const clear = () => anim.cancel();
    anim.onfinish = clear;
    anim.oncancel = clear;
}

function flyGhost(deck: Element, to: DOMRect, delay: number) {
    const top = deck.lastElementChild;
    if (!(top instanceof HTMLElement)) return;
    const from = top.getBoundingClientRect();
    const ghost = top.cloneNode(true) as HTMLElement;
    Object.assign(ghost.style, {
        position: "fixed",
        left: `${from.left}px`,
        top: `${from.top}px`,
        width: `${from.width}px`,
        margin: "0",
        zIndex: "60",
        pointerEvents: "none",
    });
    document.body.append(ghost);
    const a = centre(from);
    const b = centre(to);
    const flight = ghost.animate(
        [
            { transform: "none", opacity: 1 },
            {
                transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(0.55) rotate(8deg)`,
                opacity: 0,
            },
        ],
        { duration: DEAL_MS + 80, delay, easing: EASE, fill: "both" }
    );
    flight.onfinish = () => ghost.remove();
    flight.oncancel = () => ghost.remove();
}

function animateDraw(event: EngineEvent, youSeat: number, deck: Element) {
    const from = deck.getBoundingClientRect();
    const ids = Array.isArray(event.cardIds) ? (event.cardIds as string[]) : [];
    if (event.seat === youSeat) {
        ids.forEach((id, i) => {
            const card = document.querySelector(`[data-hand-card="${CSS.escape(id)}"]`);
            if (card) flyIn(card, from, i * STAGGER_MS);
        });
        return;
    }
    const panel = document.querySelector(`[data-seat="${String(event.seat)}"]`);
    if (!panel) return;
    const count = typeof event.count === "number" ? event.count : ids.length;
    for (let i = 0; i < count; i++) flyGhost(deck, panel.getBoundingClientRect(), i * STAGGER_MS);
}

function glow(element: Element, delay: number) {
    element.animate(
        [
            { filter: "drop-shadow(0 0 0 rgb(232 182 90 / 0%))" },
            { filter: "drop-shadow(0 0 14px rgb(232 182 90 / 95%))" },
            { filter: "drop-shadow(0 0 0 rgb(232 182 90 / 0%))" },
        ],
        { duration: 900, delay: delay + DEAL_MS - 120, easing: "ease-out" }
    );
}

function animateToBox(event: EngineEvent, youSeat: number, delay: number) {
    if (typeof event.cardId !== "string") return;
    const seat = String(event.seat);
    const card = document.querySelector(
        `[data-seat="${seat}"] [data-card="${CSS.escape(event.cardId)}"]`
    );
    const source =
        event.seat === youSeat
            ? document.querySelector('[aria-label="Your hand"]')
            : document.querySelector("[data-pile]");
    if (!card || !source) return;
    flyIn(card, source.getBoundingClientRect(), delay);
    glow(card, delay);
}

function glowInPlace(event: EngineEvent, delay: number) {
    if (typeof event.cardId !== "string") return;
    const card = document.querySelector(
        `[data-seat="${String(event.seat)}"] [data-card="${CSS.escape(event.cardId)}"]`
    );
    if (card) glow(card, delay - DEAL_MS + 120);
}

function animatePlay(event: EngineEvent, youSeat: number) {
    const pile = document.querySelector("[data-pile] > *");
    const source =
        event.seat === youSeat
            ? document.querySelector('[aria-label="Your hand"]')
            : document.querySelector(`[data-seat="${String(event.seat)}"]`);
    if (pile && source) flyIn(pile, source.getBoundingClientRect(), 0);
}

export function useTableMotion(game: GamePayload) {
    useLayoutEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const deck = document.querySelector("[data-deck]");
        const youSeat = game.view.you.seat;
        const lastPile = game.events.findLast((event) => TO_PILE.has(event.type));
        let landed = 0;
        for (const event of game.events) {
            if (event.type === "cards.drawn" && deck) animateDraw(event, youSeat, deck);
            if (TO_BOX.has(event.type)) animateToBox(event, youSeat, STAGGER_MS * landed++);
            if (IN_PLACE.has(event.type)) glowInPlace(event, STAGGER_MS * landed++);
        }
        if (lastPile) animatePlay(lastPile, youSeat);
    }, [game]);
}
