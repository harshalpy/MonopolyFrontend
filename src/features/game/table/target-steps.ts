import type { Intent } from "../game-types";

export type ActionIntent = Extract<Intent, { kind: "action" }>;

export function needsTarget(plays: Intent[]): plays is ActionIntent[] {
    return (
        plays.length > 0 && plays.every((i) => i.kind === "action" && i.targetSeat !== undefined)
    );
}

export const targetOf = (intent: ActionIntent) => intent.targetCardId ?? intent.setId ?? null;

export const unique = <T>(values: T[]) => [...new Set(values)];

export function guidedAction(intent: Intent | undefined) {
    return intent?.kind === "action" ? intent : null;
}

export function initialSeat(options: ActionIntent[], seats: number[]) {
    const skip = seats.length === 1 && options.some((o) => targetOf(o) !== null);
    return skip ? (seats[0] ?? null) : null;
}

export const STEP_LABELS = { player: "Player", target: "Their card", give: "Your card" } as const;

export type TargetStepId = keyof typeof STEP_LABELS;

export function currentStep(seat: number | null, target: string | null): TargetStepId {
    if (seat === null) return "player";
    return target === null ? "target" : "give";
}

export function stepsFor(options: ActionIntent[]) {
    const steps: TargetStepId[] = ["player"];
    if (options.some((o) => targetOf(o) !== null)) steps.push("target");
    if (options.some((o) => o.giveCardId)) steps.push("give");
    return steps;
}
