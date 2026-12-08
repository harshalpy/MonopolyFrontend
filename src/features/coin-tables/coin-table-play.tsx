"use client";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Finding } from "./coin-table-queue";
import { TierList } from "./coin-table-tiers";
import { authClient } from "@/lib/auth-client";
import { ComebackOffer } from "./comeback-offer";
import { AssetImage } from "@/components/asset-image";
import { ShieldBalance } from "@/features/puzzles/coin";
import type { CoinQueue, CoinTables } from "@/schemas/game";
import { Loader2Icon, CircleAlertIcon } from "lucide-react";
import { allowDirectJoin } from "@/features/game/direct-join";
import { n, type Tier, type Format } from "./coin-table-utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useRef, useState, useEffect, useCallback } from "react";
import { refreshWallet, useWallet } from "@/features/account/wallet-store";
import { VerifyEmailCard, isEmailNotVerified } from "@/features/account/verify-email";
import { getCoinQueue, getCoinTables, joinCoinQueue, leaveCoinQueue } from "@/lib/api/coin-tables";

const POLL_MS = 2_000;

function useQueue(signedIn: boolean) {
    const router = useRouter();
    const [queue, setQueueState] = useState<CoinQueue | null>(null);
    const [tick, setTick] = useState(0);
    const changes = useRef(0);
    const setQueue = useCallback((next: CoinQueue) => {
        changes.current += 1;
        setQueueState(next);
    }, []);

    useEffect(() => {
        if (!signedIn) return;
        let live = true;
        const seen = changes.current;
        getCoinQueue()
            .then((next) => {
                if (live && seen === changes.current) setQueueState(next);
            })
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [signedIn, tick]);

    useEffect(() => {
        if (queue?.status === "matched") {
            refreshWallet();
            allowDirectJoin(queue.roomCode);
            router.push(`/room/${queue.roomCode}`);
        }
        if (queue?.status !== "waiting") return;
        const timer = setTimeout(() => setTick((t) => t + 1), POLL_MS);
        return () => clearTimeout(timer);
    }, [queue, router]);

    return { queue, setQueue };
}

function useSelection() {
    const [catalogue, setCatalogue] = useState<CoinTables | null>(null);
    const [failed, setFailed] = useState(false);
    const [formatId, setFormatId] = useState("3x");
    const [openId, setOpenId] = useState("bronze");
    useEffect(() => {
        getCoinTables()
            .then(setCatalogue)
            .catch(() => setFailed(true));
    }, []);
    const format = catalogue?.formats.find((f) => f.id === formatId) ?? catalogue?.formats[0];
    return { catalogue, failed, format, openId, setFormatId, setOpenId };
}

export function CoinTablePlay() {
    const { data: session, isPending } = authClient.useSession();
    const wallet = useWallet(session?.user.id);
    const { catalogue, failed, format, openId, setFormatId, setOpenId } = useSelection();
    const { queue, setQueue } = useQueue(Boolean(session));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [needsVerify, setNeedsVerify] = useState(false);
    const shown = error ?? (failed ? "Couldn't load the Coin tables. Reload to try again." : null);

    async function act(run: () => Promise<CoinQueue>) {
        setBusy(true);
        setError(null);
        setNeedsVerify(false);
        try {
            setQueue(await run());
        } catch (e) {
            if (isEmailNotVerified(e)) setNeedsVerify(true);
            else setError(errorText(e));
        } finally {
            setBusy(false);
        }
    }

    const { coins, shields } = balances(session ? wallet : null);
    return (
        <section id="play" aria-label="Find a table" className="grid gap-4">
            <PlayHeader
                tabs={
                    catalogue && format && !isQueued(queue) ? (
                        <FormatTabs catalogue={catalogue} format={format} onFormat={setFormatId} />
                    ) : null
                }
                coins={coins}
                shields={shields}
                error={shown}
                needsVerify={needsVerify}
            />
            {session?.user.emailVerified !== false ? <ComebackOffer wallet={wallet} /> : null}
            <PlayBody
                failed={failed}
                loading={isPending || !catalogue || !format}
                catalogue={catalogue}
                format={format}
                queue={queue}
                list={{
                    openId,
                    coins,
                    signedIn: Boolean(session),
                    busy,
                    onOpen: setOpenId,
                    onJoin: (tier: Tier) => {
                        if (format) void act(() => joinCoinQueue(tier.id, format.id));
                    },
                }}
                onCancel={() => void act(leaveCoinQueue)}
            />
        </section>
    );
}

const errorText = (error: unknown) =>
    error instanceof Error ? error.message : "Something went wrong";

const balances = (wallet: ReturnType<typeof useWallet> | null) => ({
    coins: wallet?.coins ?? null,
    shields: wallet?.shields ?? null,
});

const isQueued = (queue: CoinQueue | null) =>
    queue?.status === "waiting" || queue?.status === "matched";

function PlayHeader({
    tabs,
    coins,
    shields,
    error,
    needsVerify,
}: {
    tabs: React.ReactNode;
    coins: number | null;
    shields: number | null;
    error: string | null;
    needsVerify: boolean;
}) {
    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3">
                {tabs ?? <span />}
                <div className="flex flex-wrap items-center gap-2">
                    {shields !== null ? <ShieldBalance shields={shields} /> : null}
                    {coins !== null ? (
                        <p className="flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 py-1 pr-3 pl-1 text-sm font-semibold text-gold tabular-nums">
                            <AssetImage src="/coins/gold.png" alt="" width={24} height={24} />
                            {n(coins)}
                        </p>
                    ) : null}
                </div>
            </div>
            {needsVerify ? <VerifyEmailCard role="alert" /> : null}
            {error ? (
                <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}
        </>
    );
}

type PlayBodyProps = {
    failed: boolean;
    loading: boolean;
    catalogue: CoinTables | null;
    format: Format | undefined;
    queue: CoinQueue | null;
    list: Omit<Parameters<typeof TierList>[0], "catalogue" | "format">;
    onCancel: () => void;
};

function PlayBody({ failed, loading, catalogue, format, queue, list, onCancel }: PlayBodyProps) {
    if (failed && !catalogue) return null;
    if (loading || !catalogue || !format)
        return (
            <div className="grid place-items-center py-12">
                <Loader2Icon className="size-7 animate-spin text-gold" aria-label="Loading" />
            </div>
        );
    if (!catalogue.enabled)
        return (
            <p className="text-muted-foreground">
                Coin tables are closed right now. Check back soon.
            </p>
        );
    if (queue?.status === "waiting" || queue?.status === "matched")
        return <Finding queue={queue} catalogue={catalogue} busy={list.busy} onCancel={onCancel} />;
    return <TierList catalogue={catalogue} format={format} {...list} />;
}

function FormatTabs({
    catalogue,
    format,
    onFormat,
}: {
    catalogue: CoinTables;
    format: Format;
    onFormat: (id: string) => void;
}) {
    return (
        <div
            role="radiogroup"
            aria-label="Table size"
            className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-black/30 p-1"
        >
            {catalogue.formats.map((f) => (
                <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={f.id === format.id}
                    onClick={() => onFormat(f.id)}
                    className={cn(
                        "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                        f.id === format.id
                            ? "bg-gold/15 text-gold ring-1 ring-gold/40"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    {f.label}
                </button>
            ))}
        </div>
    );
}
