import { preload } from "react-dom";
import { assetUrl } from "./asset-url";

export const DECK_ART_WIDTH = 210;
export const DECK_ART_HEIGHT = Math.round((DECK_ART_WIDTH * 430) / 280);

/** Cache-bust for CDN-immutable deck WebPs. */
const DECK_ART_VERSION = "restore-20261113";

export const deckArt = (art: string) =>
    `${assetUrl(`/cards/deck/${art}.webp`)}?v=${DECK_ART_VERSION}`;

const preloaded = new Set<string>();

export function preloadDeckArts(arts: Iterable<string>) {
    for (const art of arts) {
        if (!art || preloaded.has(art)) continue;
        preloaded.add(art);
        preload(deckArt(art), { as: "image" });
    }
}
