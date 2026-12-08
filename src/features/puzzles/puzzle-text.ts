import type { DailyStatus, PuzzleGoal } from "@/schemas/puzzles";

export function goalText(goal: PuzzleGoal) {
    switch (goal.kind) {
        case "win":
            return "Win the match this turn";
        case "collect":
            return `Collect ${goal.amount}M this turn`;
        case "completeSets":
            return goal.count === 1 ? "Complete a set" : `Complete ${goal.count} sets`;
        case "bank":
            return `Bank ${goal.amount}M or more`;
        case "steal":
            return "Steal a property";
    }
}

export const MOVES: Record<string, string> = {
    bank: "💰 Bank",
    lay: "🏠 Lay",
    place: "📥 Place",
    moveWild: "🔁 Wild",
    moveUpgrade: "🏗️ Move",
    bankUpgrade: "🏦 Bank",
    action: "🎯 Action",
    rent: "🧾 Rent",
    respond: "🛡️ Veto",
    pay: "💸 Pay",
    discard: "🗑️ Discard",
};

function attemptGrid(daily: DailyStatus) {
    const { used, max } = daily.attempts;
    const misses = daily.solved ? (daily.solvedAttempt ?? used) - 1 : used;
    const solved = daily.solved ? 1 : 0;
    return (
        "🟥".repeat(misses) + "🟩".repeat(solved) + "⬜".repeat(Math.max(0, max - misses - solved))
    );
}

export const stopwatch = (ms: number) => {
    const seconds = Math.round(ms / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

export function headline(daily: DailyStatus) {
    const attempt = daily.solvedAttempt ?? daily.attempts.used;
    if (attempt === 1 && (daily.solvedMs ?? Infinity) <= 30_000)
        return "⚡ Lightning deal! Cracked it first try";
    if (attempt === 1) return "🎯 First-try deal!";
    if (attempt >= daily.attempts.max) return "😅 Clutch! Cracked it on the final try";
    return `💪 Cracked it on try ${attempt} of ${daily.attempts.max}`;
}

export function shareText(daily: DailyStatus) {
    const header = `🃏 DEAL EMPIRE · Daily Deal #${daily.number}`;
    if (!daily.solved)
        return [header, "💀 The deal won today. Out of tries!", attemptGrid(daily)].join("\n");
    const line = (daily.line ?? [])
        .map((move) => MOVES[move])
        .filter(Boolean)
        .join(" ➜ ");
    return [
        header,
        headline(daily),
        `${attemptGrid(daily)}  ⏱️ ${stopwatch(daily.solvedMs ?? 0)}`,
        line,
    ]
        .filter(Boolean)
        .join("\n");
}

export function formatMs(ms: number) {
    const seconds = Math.round(ms / 1000);
    return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
