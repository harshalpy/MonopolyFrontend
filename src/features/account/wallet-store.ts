"use client";

import { getMeBootstrap } from "@/lib/api/me";
import type { Wallet } from "@/schemas/stats";
import { getWallet } from "@/lib/api/coin-tables";
import { useEffect, useSyncExternalStore } from "react";
import { resetMeBootstrap, setDailyRewards } from "./me-bootstrap";

let current: Wallet | null = null;
let owner: string | null = null;
let bootstrapInFlight: Promise<void> | null = null;
let walletInFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

const emit = () => {
    for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

/** Shared bootstrap: wallet + daily rewards in one auth + one DB round-trip. */
export function refreshWallet(opts?: { walletOnly?: boolean }) {
    if (opts?.walletOnly) {
        walletInFlight ??= getWallet()
            .then(setWallet)
            .catch(() => undefined)
            .finally(() => {
                walletInFlight = null;
            });
        return walletInFlight;
    }
    bootstrapInFlight ??= getMeBootstrap()
        .then((data) => {
            setWallet(data.wallet);
            setDailyRewards(data.rewards);
        })
        .catch(() => undefined)
        .finally(() => {
            bootstrapInFlight = null;
        });
    return bootstrapInFlight;
}

export function setWallet(wallet: Wallet) {
    current = wallet;
    emit();
}

/** Test helper - drop in-memory wallet + in-flight bootstrap. */
export function clearWalletCache() {
    current = null;
    owner = null;
    bootstrapInFlight = null;
    walletInFlight = null;
    emit();
}

export function useWallet(userId: string | undefined) {
    const wallet = useSyncExternalStore(
        subscribe,
        () => current,
        () => null
    );
    useEffect(() => {
        if (!userId) return;
        if (owner !== userId) {
            owner = userId;
            current = null;
            emit();
            resetMeBootstrap(userId);
        }
        void refreshWallet();
    }, [userId]);
    return userId ? wallet : null;
}
