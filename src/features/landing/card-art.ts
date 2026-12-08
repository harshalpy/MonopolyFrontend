import { deckArt, DECK_ART_WIDTH, DECK_ART_HEIGHT } from "@/lib/deck-art";

export type CardArt = {
    src: string;
    alt: string;
    width: number;
    height: number;
};

const face = (art: string, alt: string): CardArt => ({
    src: deckArt(art),
    alt,
    width: DECK_ART_WIDTH,
    height: DECK_ART_HEIGHT,
});

export const CARD_ART = {
    fernHill: face("prop-evergreen-heights-fern-hill", "Fern Hill property card"),
    citywideRent: face("rent-citywide", "Citywide Rent card"),
    hostileTakeover: face("action-hostile-takeover", "Hostile Takeover action card"),
    twinWild: face("wild-blossom-row-ember-quarter", "Twin Wild property card"),
    veto: face("action-veto", "Veto action card"),
    mynt5: face("money-5", "5M Mynt money card"),
    quickGrab: face("action-quick-grab", "Quick Grab action card"),
    windfall: face("action-windfall", "Windfall action card"),
} satisfies Record<string, CardArt>;
