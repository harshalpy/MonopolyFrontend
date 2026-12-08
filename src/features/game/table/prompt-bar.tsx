"use client";

import { Bar } from "./prompt-shell";
import { CardFace } from "../card-face";
import { Countdown } from "./countdown";
import { Button } from "@/components/ui/button";
import { RespondPrompt } from "./respond-prompt";
import { useState, type ReactNode } from "react";
import { PayDialog, payeeName } from "./pay-dialog";
import { HourglassIcon, HandCoinsIcon } from "lucide-react";
import type { Intent, Prompt, GamePayload } from "../game-types";

type PromptBarProps = {
    game: GamePayload;
    onIntent: (intent: Intent) => void;
    discardPicks: string[];
    deadline: number | null;
};

export function PromptBar({ game, onIntent, discardPicks, deadline }: PromptBarProps) {
    const [settled, setSettled] = useState<string | null>(null);
    const prompt = game.view.prompts[0];
    const pendingId = game.view.pending?.id ?? null;
    const timer = <Countdown deadline={deadline} className="text-muted-foreground tabular-nums" />;
    if (prompt?.kind === "respond")
        return (
            <RespondPrompt
                key={pendingId}
                game={game}
                prompt={prompt}
                onIntent={onIntent}
                onSettled={() => setSettled(pendingId)}
                timer={timer}
            />
        );
    if (prompt?.kind === "pay")
        return (
            <PayPrompt
                key={pendingId}
                game={game}
                prompt={prompt}
                onIntent={onIntent}
                startOpen={pendingId !== settled}
                timer={timer}
            />
        );
    if (prompt?.kind === "discard") {
        return (
            <Bar
                icon={<HourglassIcon className="text-gold" />}
                text={`Pick ${prompt.count} card(s) from your hand to discard.`}
                timer={timer}
            >
                <Button
                    className="h-9 rounded-xl bg-gold px-4 font-semibold text-[#1b1206] hover:bg-gold/90"
                    disabled={discardPicks.length !== prompt.count}
                    onClick={() => onIntent({ kind: "discard", cardIds: discardPicks })}
                >
                    Discard {discardPicks.length}/{prompt.count}
                </Button>
            </Bar>
        );
    }
    const pending = game.view.phase === "pending" ? game.view.pending : null;
    if (!pending) return null;
    const waiting = pending.targets
        .filter((t) => t.status === "responding" || t.status === "paying")
        .map((t) => game.seats[t.seat]?.name ?? `Seat ${t.seat}`);
    return (
        <Bar
            icon={<HourglassIcon className="text-muted-foreground" />}
            text={`Waiting for ${waiting.join(", ") || "players"}…`}
            timer={timer}
        />
    );
}

function PayPrompt({
    game,
    prompt,
    onIntent,
    startOpen,
    timer,
}: {
    game: GamePayload;
    prompt: Extract<Prompt, { kind: "pay" }>;
    onIntent: (intent: Intent) => void;
    startOpen: boolean;
    timer: ReactNode;
}) {
    const [choosing, setChoosing] = useState(startOpen);
    const pay = (cardIds: string[]) => {
        setChoosing(false);
        onIntent({ kind: "pay", cardIds });
    };
    return (
        <>
            <Bar
                icon={<HandCoinsIcon className="text-coral" />}
                text={`You owe ${payeeName(game)} ${prompt.amountDue}M. No change is given.`}
                timer={timer}
            >
                {prompt.suggested.map((id, i) => (
                    <CardFace
                        key={id}
                        cardId={id}
                        size="sm"
                        className={i > 0 ? "-ml-6" : undefined}
                    />
                ))}
                <Button
                    variant="outline"
                    className="h-9 rounded-xl border-white/20 bg-white/[0.04] px-3"
                    onClick={() => setChoosing(true)}
                >
                    Choose cards
                </Button>
                <Button
                    className="h-9 rounded-xl bg-gold px-3 font-semibold text-[#1b1206] hover:bg-gold/90"
                    onClick={() => pay(prompt.suggested)}
                >
                    {prompt.suggested.length ? "Pay these" : "You have nothing to pay"}
                </Button>
            </Bar>
            <PayDialog
                open={choosing}
                onOpenChange={setChoosing}
                game={game}
                prompt={prompt}
                onPay={pay}
            />
        </>
    );
}
