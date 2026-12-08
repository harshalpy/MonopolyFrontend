"use client";

import { moveOptionFocus } from "./shortcuts";
import { ChevronLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Steps, PlayerStep } from "./target-pickers";
import { GiveStep, TargetStep } from "./target-sets";
import { useState, type KeyboardEvent } from "react";
import type { Intent, PublicPlayer } from "../game-types";
import {
    unique,
    stepsFor,
    targetOf,
    currentStep,
    initialSeat,
    type ActionIntent,
} from "./target-steps";

type TargetFlowProps = {
    options: ActionIntent[];
    players: PublicPlayer[];
    youSeat: number;
    seatName: (seat: number) => string;
    onChoose: (intent: Intent) => void;
    onClose: () => void;
};

export function TargetFlow({
    options,
    players,
    youSeat,
    seatName,
    onChoose,
    onClose,
}: TargetFlowProps) {
    const seats = unique(options.map((o) => o.targetSeat ?? -1));
    const [seat, setSeat] = useState(() => initialSeat(options, seats));
    const [target, setTarget] = useState<string | null>(null);
    const forSeat = options.filter((o) => o.targetSeat === seat);
    const forTarget = forSeat.filter((o) => targetOf(o) === target);
    const player = players.find((p) => p.seat === seat);
    const steps = stepsFor(options);
    const playerSkipped = seats.length === 1 && options.some((o) => targetOf(o) !== null);

    function choosePlayer(next: number) {
        const choices = options.filter((o) => o.targetSeat === next);
        const first = choices[0];
        if (first && choices.every((o) => targetOf(o) === null)) onChoose(first);
        else setSeat(next);
    }
    function chooseTarget(next: string) {
        const choices = forSeat.filter((o) => targetOf(o) === next);
        const first = choices[0];
        if (first && choices.every((o) => !o.giveCardId)) onChoose(first);
        else setTarget(next);
    }
    function back() {
        if (target !== null) {
            setTarget(null);
            return;
        }
        if (playerSkipped || seats.length <= 1) {
            onClose();
            return;
        }
        setSeat(null);
    }

    const step = currentStep(seat, target);
    const canGoBack = step !== "player";
    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const undo = event.key.toLowerCase() === "z" && (event.ctrlKey || event.metaKey);
        if (!undo) {
            moveOptionFocus(event);
            return;
        }
        event.preventDefault();
        if (canGoBack) back();
    }

    return (
        <div className="grid gap-4" onKeyDown={onKeyDown}>
            <Steps steps={steps} current={step} />
            {step === "player" ? (
                <PlayerStep
                    seats={seats}
                    options={options}
                    players={players}
                    seatName={seatName}
                    onPick={choosePlayer}
                />
            ) : null}
            {step === "target" && player ? (
                <TargetStep
                    player={player}
                    options={forSeat}
                    seatName={seatName}
                    onPick={chooseTarget}
                />
            ) : null}
            {step === "give" ? (
                <GiveStep
                    options={forTarget}
                    you={players.find((p) => p.seat === youSeat)}
                    onPick={(give) => {
                        const choice = forTarget.find((o) => o.giveCardId === give);
                        if (choice) onChoose(choice);
                    }}
                />
            ) : null}
            {canGoBack ? (
                <Button
                    type="button"
                    variant="outline"
                    className="justify-self-start"
                    onClick={back}
                >
                    <ChevronLeftIcon className="size-4" />
                    Go back
                </Button>
            ) : null}
        </div>
    );
}
