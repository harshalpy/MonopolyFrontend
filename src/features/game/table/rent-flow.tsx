"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCatalogue } from "../catalogue-context";
import { OptionTile, type Names } from "./option-tile";
import { bankTotal, completeCount } from "./table-utils";
import type { Intent, PublicPlayer } from "../game-types";
import { useEffect, useState, type CSSProperties } from "react";
import { ChevronLeftIcon, ChevronRightIcon, HomeIcon, BotIcon } from "lucide-react";

export type RentIntent = Extract<Intent, { kind: "rent" }>;

export function needsRentTarget(plays: Intent[]): plays is RentIntent[] {
    return plays.length > 0 && plays.every((i) => i.kind === "rent" && i.targetSeat !== undefined);
}

const unique = <T,>(values: T[]) => [...new Set(values)];

const RENT_STEPS = ["district", "player"] as const;
type RentStep = (typeof RENT_STEPS)[number];

const RENT_STEP_LABELS = { district: "District", player: "Player" } as const;

type RentFlowProps = {
    options: RentIntent[];
    players: PublicPlayer[];
    names: Names;
    onChoose: (intent: Intent) => void;
    onClose: () => void;
};

export function RentFlow({ options, players, names, onChoose, onClose }: RentFlowProps) {
    const districts = unique(options.map((o) => o.district));
    const [district, setDistrict] = useState<string | null>(() =>
        districts.length === 1 ? (districts[0] ?? null) : null
    );
    const forDistrict = options.filter((o) => o.district === district);
    const seats = unique(
        forDistrict.map((o) => o.targetSeat).filter((s): s is number => s !== undefined)
    );
    const [seat, setSeat] = useState<number | null>(() =>
        district !== null && seats.length === 1 ? (seats[0] ?? null) : null
    );
    const forSeat = forDistrict.filter((o) => o.targetSeat === seat);
    const step: RentStep = district === null ? "district" : "player";

    useEffect(() => {
        if (districts.length !== 1 || seats.length !== 1 || forSeat.length !== 1) return;
        const only = forSeat[0];
        if (only) onChoose(only);
        // Pre-narrowed citywide with a single target - skip the empty picker.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function pickDistrict(next: string) {
        const choices = options.filter((o) => o.district === next);
        const nextSeats = unique(
            choices.map((o) => o.targetSeat).filter((s): s is number => s !== undefined)
        );
        setDistrict(next);
        if (nextSeats.length === 1) {
            const only = nextSeats[0]!;
            setSeat(only);
            const narrowed = choices.filter((o) => o.targetSeat === only);
            if (narrowed.length === 1 && narrowed[0]) onChoose(narrowed[0]);
            return;
        }
        setSeat(null);
    }

    function pickSeat(next: number) {
        const choices = forDistrict.filter((o) => o.targetSeat === next);
        if (choices.length === 1 && choices[0]) {
            onChoose(choices[0]);
            return;
        }
        setSeat(next);
    }

    function back() {
        if (seat !== null && districts.length > 0) {
            setSeat(null);
            if (districts.length === 1) onClose();
            return;
        }
        if (district !== null && districts.length > 1) {
            setDistrict(null);
            return;
        }
        onClose();
    }

    // After district + player, multiple surge variants remain - pick one.
    if (district !== null && seat !== null && forSeat.length > 1) {
        return (
            <div className="grid gap-4">
                <RentSteps current="player" />
                <p className="text-sm text-muted-foreground">
                    Charge {names.districtName(district)} against {names.seatName(seat)}. Double it
                    with Rent Surge?
                </p>
                <div className="-m-2 grid max-h-84 gap-2.5 overflow-y-auto p-2">
                    {forSeat.map((intent, i) => (
                        <OptionTile key={i} intent={intent} names={names} onChoose={onChoose} />
                    ))}
                </div>
                <Button
                    type="button"
                    variant="outline"
                    className="justify-self-start"
                    onClick={back}
                >
                    <ChevronLeftIcon className="size-4" />
                    Go back
                </Button>
            </div>
        );
    }

    return (
        <div className="grid gap-4">
            <RentSteps current={step} />
            {step === "district" ? (
                <DistrictStep
                    districts={districts}
                    options={options}
                    names={names}
                    onPick={pickDistrict}
                />
            ) : null}
            {step === "player" && district ? (
                <PlayerPickStep
                    seats={seats}
                    district={district}
                    options={forDistrict}
                    players={players}
                    names={names}
                    onPick={pickSeat}
                />
            ) : null}
            <Button type="button" variant="outline" className="justify-self-start" onClick={back}>
                <ChevronLeftIcon className="size-4" />
                Go back
            </Button>
        </div>
    );
}

function RentSteps({ current }: { current: RentStep }) {
    // Reuse the action-target Steps chrome with rent labels.
    const steps = RENT_STEPS.map((id) => id);
    const index = steps.indexOf(current);
    return (
        <div className="flex items-center gap-2 text-xs">
            {steps.map((step, i) => (
                <span key={step} className="flex items-center gap-2">
                    {i > 0 ? (
                        <ChevronRightIcon className="size-3 text-muted-foreground/50" />
                    ) : null}
                    <span
                        className={cn(
                            "flex items-center gap-1.5 font-medium",
                            i === index
                                ? "text-gold"
                                : i < index
                                  ? "text-foreground/80"
                                  : "text-muted-foreground/60"
                        )}
                    >
                        <span
                            className={cn(
                                "grid size-5 place-items-center rounded-full text-[0.65rem] ring-1",
                                i === index ? "bg-gold text-[#1b1206] ring-gold" : "ring-white/15"
                            )}
                        >
                            {i + 1}
                        </span>
                        {RENT_STEP_LABELS[step]}
                    </span>
                </span>
            ))}
        </div>
    );
}

function DistrictStep({
    districts,
    options,
    names,
    onPick,
}: {
    districts: string[];
    options: RentIntent[];
    names: Names;
    onPick: (district: string) => void;
}) {
    return (
        <div className="grid gap-2.5">
            <p className="text-sm text-muted-foreground">
                Choose which district to charge rent for.
            </p>
            {districts.map((district) => {
                const sample = options.find(
                    (o) => o.district === district && !o.surgeCardIds?.length
                );
                const amount = names.rentOf?.(district);
                const tint = names.districtColor?.(district);
                return (
                    <button
                        key={district}
                        type="button"
                        data-option
                        onClick={() => onPick(district)}
                        style={tint ? ({ "--tint": tint } as CSSProperties) : undefined}
                        className="group flex w-full items-center gap-3.5 rounded-2xl bg-linear-to-r from-(--tint)/40 via-(--tint)/15 to-(--tint)/[0.05] p-3.5 text-left shadow-[inset_0_0_0_1px_rgb(255_255_255/12%)] transition hover:from-(--tint)/55 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
                    >
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-(--tint) text-black/75 ring-1 ring-white/25">
                            <HomeIcon className="size-5" aria-hidden="true" />
                        </span>
                        <span className="grid min-w-0 flex-1 gap-0.5">
                            <span className="truncate font-semibold">
                                {names.districtName(district)}
                            </span>
                            <span className="text-sm text-muted-foreground">
                                {amount !== undefined
                                    ? `${amount}M rent now`
                                    : sample
                                      ? "Charge this district"
                                      : ""}
                            </span>
                        </span>
                        {amount !== undefined ? (
                            <span className="text-xl font-semibold text-gold tabular-nums">
                                +{amount}M
                            </span>
                        ) : null}
                        <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </button>
                );
            })}
        </div>
    );
}

function PlayerPickStep({
    seats,
    district,
    options,
    players,
    names,
    onPick,
}: {
    seats: number[];
    district: string;
    options: RentIntent[];
    players: PublicPlayer[];
    names: Names;
    onPick: (seat: number) => void;
}) {
    const lookup = useCatalogue();
    const amount = names.rentOf?.(district);
    return (
        <div className="grid gap-2.5 sm:grid-cols-2">
            <p className="text-sm text-muted-foreground sm:col-span-2">
                Who pays {names.districtName(district)}
                {amount !== undefined ? ` (${amount}M)` : ""} rent?
            </p>
            {seats.map((seat) => {
                const player = players.find((p) => p.seat === seat);
                const surges = unique(
                    options
                        .filter((o) => o.targetSeat === seat)
                        .map((o) => o.surgeCardIds?.length ?? 0)
                ).length;
                return (
                    <button
                        key={seat}
                        type="button"
                        data-option
                        onClick={() => onPick(seat)}
                        className="group flex items-center gap-3 rounded-2xl border border-gold/30 bg-linear-to-r from-gold/12 to-gold/[0.03] p-3 text-left transition-all hover:border-gold/70 hover:from-gold/22 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
                    >
                        <span
                            aria-hidden="true"
                            className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-lg font-semibold ring-2 ring-white/15"
                        >
                            {player?.isBot ? (
                                <BotIcon className="size-5" />
                            ) : (
                                names.seatName(seat).slice(0, 1)
                            )}
                        </span>
                        <span className="grid min-w-0 flex-1 gap-0.5">
                            <span className="truncate font-semibold">{names.seatName(seat)}</span>
                            <span className="text-xs text-muted-foreground">
                                {player
                                    ? `${completeCount(lookup, player.sets)} sets · ${bankTotal(lookup, player.bank)}M bank`
                                    : ""}
                                {surges > 1 ? " · surge options" : ""}
                            </span>
                        </span>
                        <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </button>
                );
            })}
        </div>
    );
}
