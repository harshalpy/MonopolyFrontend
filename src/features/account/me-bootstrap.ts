import type { DailyRewards } from "@/schemas/rewards";

let rewards: DailyRewards | null = null;
let owner: string | null = null;
const listeners = new Set<() => void>();

const emit = () => {
    for (const listener of listeners) listener();
};

export function getCachedDailyRewards() {
    return rewards;
}

export function setDailyRewards(next: DailyRewards) {
    rewards = next;
    emit();
}

export function subscribeDailyRewards(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function resetMeBootstrap(userId: string | undefined) {
    if (!userId) {
        owner = null;
        rewards = null;
        emit();
        return;
    }
    if (owner !== userId) {
        owner = userId;
        rewards = null;
        emit();
    }
}

/** Test helper - clear cached daily rewards between cases. */
export function clearDailyRewardsCache() {
    owner = null;
    rewards = null;
    emit();
}
