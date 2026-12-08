import type { PropertySet } from "../game-types";

type Lookup = {
    card: (id: string) => { value: number; type: string } | undefined;
    setSize: (id: string) => number;
};

export const bankTotal = (lookup: Lookup, ids: readonly string[]) =>
    ids.reduce((sum, id) => sum + (lookup.card(id)?.value ?? 0), 0);

export function isComplete(lookup: Lookup, set: PropertySet) {
    const real = set.cards.some(
        (c) => lookup.card(c.cardId)?.type === "property" || (lookup.card(c.cardId)?.value ?? 0) > 0
    );
    return set.cards.length >= lookup.setSize(set.district) && real;
}

export const completeCount = (lookup: Lookup, sets: readonly PropertySet[]) =>
    new Set(sets.filter((set) => isComplete(lookup, set)).map((set) => set.district)).size;

const CASH_ALARM = 3;

export function threatOf(
    lookup: Lookup,
    player: { sets: readonly PropertySet[]; bank: readonly string[] },
    goals: { setsToWin: number; cashToWin: number }
) {
    const sets = completeCount(lookup, player.sets);
    const cash = bankTotal(lookup, player.bank);
    const setsMissing = Math.max(0, goals.setsToWin - sets);
    const cashMissing = Math.max(0, goals.cashToWin - cash);
    return {
        sets: Math.min(1, sets / goals.setsToWin),
        cash: Math.min(1, cash / goals.cashToWin),
        oneAway: setsMissing <= 1 && cashMissing < CASH_ALARM && setsMissing + cashMissing > 0,
    };
}

export function secondsLeft(deadline: number | null, now: number) {
    return deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function secondsElapsed(startedAt: number, now: number) {
    return Math.max(0, Math.floor((now - startedAt) / 1000));
}

export function formatClock(seconds: number) {
    const pad = (n: number) => String(n).padStart(2, "0");
    const hours = Math.floor(seconds / 3600);
    const rest = `${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
    return hours > 0 ? `${hours}:${rest}` : `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
}
